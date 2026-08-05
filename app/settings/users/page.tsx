"use client";

import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Trash2, UserPlus, ShieldCheck, Mail } from "lucide-react";
import { useSession } from "next-auth/react";

interface AllowedUser {
  _id: string;
  email: string;
  role: string;
  createdAt: string;
}

export default function AdminManagementPage() {
  const { data: session } = useSession();
  const [users, setUsers] = useState<AllowedUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [newEmail, setNewEmail] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await fetch("/api/allowed-users");
      if (res.ok) {
        const data = await res.json();
        setUsers(data);
      }
    } catch (err) {
      console.error("Failed to fetch users");
    } finally {
      setLoading(false);
    }
  };

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setAdding(true);

    try {
      const res = await fetch("/api/allowed-users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: newEmail }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Gagal menambahkan admin");
      }

      setNewEmail("");
      fetchUsers();
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setAdding(false);
    }
  };

  const handleDelete = async (id: string, email: string) => {
    if (email === session?.user?.email) {
      alert("Anda tidak bisa menghapus akses Anda sendiri.");
      return;
    }

    if (!confirm(`Apakah Anda yakin ingin menghapus akses untuk ${email}?`)) {
      return;
    }

    try {
      const res = await fetch(`/api/allowed-users/${id}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Gagal menghapus admin");
      }

      fetchUsers();
    } catch (err: any) {
      alert(err.message);
    }
  };

  return (
    <div className="p-8 max-w-4xl mx-auto w-full space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 ease-out pb-24">
      <div>
        <h1 className="text-3xl font-light text-navy tracking-tight mb-2">
          Manajemen <span className="font-semibold text-blue">Admin</span>
        </h1>
        <p className="text-muted-foreground">
          Kelola daftar email yang memiliki akses ke dashboard ini.
        </p>
      </div>

      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <h2 className="text-lg font-medium text-navy mb-4 flex items-center gap-2">
          <UserPlus className="h-5 w-5 text-blue" />
          Tambah Admin Baru
        </h2>
        
        <form onSubmit={handleAddUser} className="flex gap-4">
          <div className="flex-1 relative">
            <Mail className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
            <Input
              type="email"
              placeholder="Alamat Email Google (contoh: budi@gmail.com)"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              className="pl-10 h-11 bg-gray-50/50"
              required
            />
          </div>
          <Button type="submit" disabled={adding || !newEmail} className="h-11 px-8">
            {adding ? "Menambahkan..." : "Tambah Akses"}
          </Button>
        </form>
        {errorMsg && <p className="text-red-500 text-sm mt-3">{errorMsg}</p>}
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100 bg-gray-50/30">
          <h2 className="text-lg font-medium text-navy flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-emerald-500" />
            Daftar Administrator
          </h2>
        </div>
        
        {loading ? (
          <div className="p-8 text-center text-gray-400">Memuat data...</div>
        ) : (
          <div className="divide-y divide-gray-100">
            {users.length === 0 ? (
              <div className="p-8 text-center text-gray-400">Belum ada admin yang terdaftar.</div>
            ) : (
              users.map((user) => (
                <div key={user._id} className="p-4 px-6 flex items-center justify-between hover:bg-gray-50/50 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="h-10 w-10 rounded-full bg-blue/10 flex items-center justify-center text-blue font-medium">
                      {user.email.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-medium text-navy">{user.email}</p>
                      <p className="text-xs text-muted-foreground flex items-center gap-2 mt-0.5">
                        <span className="bg-gray-100 px-2 py-0.5 rounded-full text-gray-600">
                          {user.role}
                        </span>
                        <span>Ditambahkan {new Date(user.createdAt).toLocaleDateString('id-ID')}</span>
                      </p>
                    </div>
                  </div>
                  
                  {user.email !== session?.user?.email && (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(user._id, user.email)}
                      className="text-red-400 hover:text-red-600 hover:bg-red-50"
                      title="Cabut Akses"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                  {user.email === session?.user?.email && (
                    <span className="text-xs text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-100">
                      Anda Saat Ini
                    </span>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
