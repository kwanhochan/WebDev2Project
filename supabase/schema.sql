-- Threadline Database
-- Author: Ngor Ruot
-- Product database schema

CREATE TABLE public.products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    description TEXT NOT NULL,
    price NUMERIC(10,2) NOT NULL CHECK (price >= 0),
    category TEXT NOT NULL,
    sizes TEXT[] NOT NULL,
    stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
    release_date DATE NOT NULL DEFAULT CURRENT_DATE,
    image_url TEXT NOT NULL
);

CREATE INDEX products_category_idx
ON public.products(category);

CREATE INDEX products_name_idx
ON public.products(name);

ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON public.products TO anon, authenticated;

CREATE POLICY "Anyone can view products"
ON public.products
FOR SELECT
TO anon, authenticated
USING (true);

BEGIN;
-- User profiles
CREATE TABLE public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT,
    role TEXT NOT NULL DEFAULT 'user'
        CHECK (role IN ('user', 'admin')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Administrator permission check
CREATE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
    SELECT EXISTS (
        SELECT 1 FROM public.profiles
        WHERE id = auth.uid()
        AND role = 'admin'
    );
$$;

REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;

REVOKE ALL ON public.profiles FROM anon, authenticated;
GRANT SELECT ON public.profiles TO authenticated;
GRANT UPDATE (role) ON public.profiles TO authenticated;

CREATE POLICY "Read own profile or admin"
ON public.profiles FOR SELECT TO authenticated
USING (id = auth.uid() OR public.is_admin());

CREATE POLICY "Admins update other users"
ON public.profiles FOR UPDATE TO authenticated
USING (public.is_admin() AND id <> auth.uid())
WITH CHECK (public.is_admin() AND id <> auth.uid());

-- Automatically create profiles on signup
CREATE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    INSERT INTO public.profiles (id, email)
    VALUES (NEW.id, NEW.email)
    ON CONFLICT (id) DO NOTHING;
    RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION public.handle_new_user();

INSERT INTO public.profiles (id, email)
SELECT id, email FROM auth.users
ON CONFLICT (id) DO NOTHING;

-- Shopping cart
CREATE TABLE public.cart_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL
        REFERENCES auth.users(id) ON DELETE CASCADE,
    product_id UUID NOT NULL
        REFERENCES public.products(id) ON DELETE CASCADE,
    size TEXT NOT NULL,
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (user_id, product_id, size)
);

ALTER TABLE public.cart_items ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.cart_items FROM anon, authenticated;
GRANT SELECT, INSERT, DELETE ON public.cart_items TO authenticated;
GRANT UPDATE (quantity) ON public.cart_items TO authenticated;

CREATE POLICY "Users manage their own cart"
ON public.cart_items FOR ALL TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

-- Validate cart quantities and sizes
CREATE FUNCTION public.validate_cart_item()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM public.products
        WHERE id = NEW.product_id
        AND NEW.size = ANY(sizes)
        AND NEW.quantity <= stock
    ) THEN
        RAISE EXCEPTION 'Invalid size or insufficient stock';
    END IF;

    RETURN NEW;
END;
$$;

CREATE TRIGGER validate_cart_before_write
BEFORE INSERT OR UPDATE ON public.cart_items
FOR EACH ROW
EXECUTE FUNCTION public.validate_cart_item();

-- Function required by Zain's cart API
CREATE FUNCTION public.add_to_cart(
    p_product_id UUID,
    p_size TEXT,
    p_quantity INTEGER
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
BEGIN
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Authentication required';
    END IF;

    IF p_quantity IS NULL OR p_quantity <= 0 THEN
        RAISE EXCEPTION 'Invalid quantity';
    END IF;

    INSERT INTO public.cart_items
        (user_id, product_id, size, quantity)
    VALUES
        (auth.uid(), p_product_id, p_size, p_quantity)
    ON CONFLICT (user_id, product_id, size)
    DO UPDATE SET quantity =
        cart_items.quantity + EXCLUDED.quantity;
END;
$$;

REVOKE ALL ON FUNCTION public.add_to_cart(UUID, TEXT, INTEGER)
FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.add_to_cart(UUID, TEXT, INTEGER)
TO authenticated;

COMMIT;