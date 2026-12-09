"use client";

/*
 * Author: Zain Ahmed
 * Date: December 8, 2026
 * Description:
 * This component is the Users tab of the admin dashboard.
 * Its props are users (every account), onUsersChange (to update the list) and currentUserId.
 * It lists each account's email, access level and sign-up date, with a button that makes a
 * regular user an admin or an admin a regular user (PATCH /api/admin/users/[id]).
 * The signed-in admin's own row has no button, so they cannot lock themselves out.
 * The output is the list of accounts with these controls and a result message.
 */

import { useState } from "react";
import { apiRequest } from "@/lib/apiClient";
import { formatDate } from "@/lib/products";

export default function UsersPanel({ users, onUsersChange, currentUserId }) {
  const [busyId, setBusyId] = useState(null);
  const [message, setMessage] = useState({ text: "", isError: false });

  // ----- Switch an account between "user" and "admin" -----
  const changeRole = async (account) => {
    const role = account.role === "admin" ? "user" : "admin";
    setBusyId(account.id);
    try {
      const updated = await apiRequest("/api/admin/users/" + account.id, "PATCH", { role });
      onUsersChange(users.map((item) => (item.id === updated.id ? updated : item)));
      setMessage({ text: updated.email + " is now " + (role === "admin" ? "an admin." : "a regular user."), isError: false });
    } catch (error) {
      setMessage({ text: error.message, isError: true });
    }
    setBusyId(null);
  };

  return (
    <div>
      {message.text && (
        <p role="status" className={`mb-4 rounded-xl px-4 py-3 text-sm ${message.isError ? "bg-red-50 text-red-800" : "bg-emerald-50 text-emerald-800"}`}>
          {message.text}
        </p>
      )}

      <ul className="divide-y divide-stone-200 rounded-3xl border border-stone-200 bg-white">
        {users.map((account) => {
          const isMe = account.id === currentUserId;
          return (
            <li key={account.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="truncate font-medium text-stone-900">
                  {account.email}
                  {isMe && <span className="ml-2 text-sm font-normal text-stone-500">(you)</span>}
                </p>
                <p className="text-sm text-stone-500">Joined {formatDate(account.createdAt)}</p>
              </div>

              <div className="flex items-center gap-3">
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                    account.role === "admin" ? "bg-amber-100 text-amber-800" : "bg-stone-100 text-stone-700"
                  }`}
                >
                  {account.role === "admin" ? "Admin" : "User"}
                </span>
                {!isMe && (
                  <button
                    type="button"
                    onClick={() => changeRole(account)}
                    disabled={busyId === account.id}
                    className="rounded-full border border-stone-300 px-3 py-1.5 text-sm text-stone-800 hover:bg-stone-100 disabled:opacity-40"
                  >
                    {account.role === "admin" ? "Make regular user" : "Make admin"}
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
