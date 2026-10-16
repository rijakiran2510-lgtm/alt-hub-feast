import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { ArrowLeft, Lock, Plus, Pencil, Trash2, X, Upload, Loader2, HelpCircle, ChevronDown, ChevronUp, ShieldCheck, ImageIcon, FileWarning } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";
import { fmtPrice } from "@/lib/format";


export const Route = createFileRoute("/admin/products")({
  head: () => ({
    meta: [{ title: "Menu Management — ALT HUB" }, { name: "robots", content: "noindex" }],
  }),
  component: AdminProductsPage,
});

interface Product {
  id: string;
  name: string;
  description: string | null;
  price: number;
  category: string;
  image_url: string | null;
  is_available: boolean;
}

const emptyForm = {
  name: "",
  description: "",
  price: "",
  category: "",
  image_url: "",
  is_available: true,
};

function ImageUploadHelp() {
  const [open, setOpen] = useState(false);

  return (
    <div className="mt-6 border border-white/10 bg-neutral-900/50">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between px-4 py-3 text-left hover:bg-white/5 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-orange-600/20">
            <HelpCircle className="h-4 w-4 text-orange-500" />
          </div>
          <div>
            <h3 className="font-inter text-sm font-medium text-white">How image uploads work</h3>
            <p className="text-xs text-white/50 font-inter">Only admins can upload product images.</p>
          </div>
        </div>
        {open ? (
          <ChevronUp className="h-4 w-4 text-white/60" />
        ) : (
          <ChevronDown className="h-4 w-4 text-white/60" />
        )}
      </button>

      {open && (
        <div className="border-t border-white/10 px-4 py-4">
          <ul className="space-y-3 text-sm text-white/80 font-inter">
            <li className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-orange-500" />
              <span>
                <strong className="text-white">Admin-only.</strong> You must have the{" "}
                <code className="rounded bg-white/10 px-1 py-0.5 text-orange-400">admin</code>{" "}
                role to upload images. If you do not see the upload button, contact an existing admin.
              </span>
            </li>
            <li className="flex items-start gap-3">
              <ImageIcon className="mt-0.5 h-4 w-4 shrink-0 text-orange-500" />
              <span>
                <strong className="text-white">Add or edit a product.</strong> Open any product form
                and click{" "}
                <strong className="text-white">Upload image</strong>. Choose a JPG, PNG, or WEBP file
                under 5 MB.
              </span>
            </li>
            <li className="flex items-start gap-3">
              <FileWarning className="mt-0.5 h-4 w-4 shrink-0 text-orange-500" />
              <span>
                <strong className="text-white">Storage is private.</strong> Images are stored in a
                private bucket. ALT HUB automatically creates a long-lived signed URL so the image
                displays on the menu and home page.
              </span>
            </li>
          </ul>
          <p className="mt-3 text-xs text-white/40 font-inter">
            Tip: If an image stops loading after a long time, regenerate it by re-uploading the same
            file.
          </p>
        </div>
      )}
    </div>
  );
}

function AdminProductsPage() {
  const { user, isAdmin, loading } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [editing, setEditing] = useState<Product | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<typeof emptyForm>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [search, setSearch] = useState("");

  const toggleAvailable = async (p: Product) => {
    const { error } = await supabase
      .from("products")
      .update({ is_available: !p.is_available })
      .eq("id", p.id);
    if (error) return toast.error(error.message);
    toast.success(p.is_available ? "Hidden from menu" : "Shown on menu");
    qc.invalidateQueries({ queryKey: ["admin-products"] });
    qc.invalidateQueries({ queryKey: ["products"] });
    qc.invalidateQueries({ queryKey: ["home-products"] });
  };

  const uploadFile = async (file: File): Promise<string | null> => {
    if (!file.type.startsWith("image/")) {
      toast.error("Please pick an image file.");
      return null;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be under 5 MB.");
      return null;
    }
    const ext = file.name.split(".").pop() || "jpg";
    const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const { error: upErr } = await supabase.storage
      .from("product-images")
      .upload(path, file, { contentType: file.type, upsert: false });
    if (upErr) throw upErr;
    const { data, error } = await supabase.storage
      .from("product-images")
      .createSignedUrl(path, 60 * 60 * 24 * 365 * 10);
    if (error) throw error;
    return data.signedUrl;
  };

  const handleUpload = async (file: File) => {
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadFile(file);
      if (url) {
        setForm((f) => ({ ...f, image_url: url }));
        toast.success("Image uploaded");
      }
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const [rowUploading, setRowUploading] = useState<string | null>(null);
  const quickUpload = async (p: Product, file: File) => {
    setRowUploading(p.id);
    try {
      const url = await uploadFile(file);
      if (!url) return;
      const { error } = await supabase.from("products").update({ image_url: url }).eq("id", p.id);
      if (error) throw error;
      toast.success(`Picture saved for ${p.name}`);
      qc.invalidateQueries({ queryKey: ["admin-products"] });
      qc.invalidateQueries({ queryKey: ["products"] });
      qc.invalidateQueries({ queryKey: ["home-products"] });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setRowUploading(null);
    }
  };

  const { data: products = [], isLoading } = useQuery({
    queryKey: ["admin-products"],
    enabled: !!isAdmin,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .order("category")
        .order("name");
      if (error) throw error;
      return data as Product[];
    },
  });

  const openNew = () => {
    setEditing(null);
    setForm(emptyForm);
    setShowForm(true);
  };
  const openEdit = (p: Product) => {
    setEditing(p);
    setForm({
      name: p.name,
      description: p.description ?? "",
      price: String(p.price),
      category: p.category,
      image_url: p.image_url ?? "",
      is_available: p.is_available,
    });
    setShowForm(true);
  };
  const close = () => {
    setShowForm(false);
    setEditing(null);
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      name: form.name.trim(),
      description: form.description.trim() || null,
      price: Number(form.price),
      category: form.category.trim(),
      image_url: form.image_url.trim() || null,
      is_available: form.is_available,
    };
    const { error } = editing
      ? await supabase.from("products").update(payload).eq("id", editing.id)
      : await supabase.from("products").insert(payload);
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success(editing ? "Product updated" : "Product created");
    close();
    qc.invalidateQueries({ queryKey: ["admin-products"] });
    qc.invalidateQueries({ queryKey: ["products"] });
    qc.invalidateQueries({ queryKey: ["home-products"] });
  };

  const remove = async (p: Product) => {
    if (!confirm(`Delete "${p.name}"?`)) return;
    const { error } = await supabase.from("products").delete().eq("id", p.id);
    if (error) return toast.error(error.message);
    toast.success("Deleted");
    qc.invalidateQueries({ queryKey: ["admin-products"] });
    qc.invalidateQueries({ queryKey: ["products"] });
  };

  if (loading)
    return (
      <div className="min-h-screen bg-neutral-950 grid place-items-center text-white/50 font-inter">
        Loading...
      </div>
    );

  if (!user || !isAdmin) {
    return (
      <div className="min-h-screen bg-neutral-950 grid place-items-center px-6 text-center">
        <div className="max-w-md">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-orange-600/20">
            <Lock className="h-8 w-8 text-orange-500" />
          </div>
          <h1 className="font-bebas text-5xl uppercase tracking-wider text-white">Access Denied</h1>
          <p className="mt-3 text-sm text-white/60 font-inter">Admins only.</p>
          <button
            onClick={() => navigate({ to: "/" })}
            className="mt-6 border border-white/20 px-5 py-2.5 text-xs uppercase tracking-widest text-white/80 hover:text-white font-inter"
          >
            Go home
          </button>
        </div>
      </div>
    );
  }

  const q = search.trim().toLowerCase();
  const byCategory = products
    .filter((p) => !q || p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q))
    .reduce<Record<string, Product[]>>((acc, p) => {
      (acc[p.category] ??= []).push(p);
      return acc;
    }, {});

  return (
    <div className="min-h-screen bg-neutral-950 text-white px-6 py-10 sm:px-10">
      <div className="mx-auto max-w-6xl">
        <Link
          to="/admin"
          className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-white/60 hover:text-white font-inter mb-6"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to orders
        </Link>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-bebas text-5xl uppercase tracking-wider">Menu Management</h1>
            <p className="text-white/60 font-inter mt-2 text-sm">
              Add, edit, and remove menu items.
            </p>
          </div>
          <button
            onClick={openNew}
            className="inline-flex items-center gap-2 bg-orange-600 px-4 py-2.5 text-xs uppercase tracking-widest hover:bg-orange-700 font-inter"
          >
            <Plus className="h-3.5 w-3.5" /> Add product
          </button>
        </div>

        <ImageUploadHelp />

        <input
          type="search"
          placeholder="Search products or categories..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="mt-6 w-full bg-neutral-900 border border-white/10 px-4 py-3 text-sm text-white font-inter focus:border-orange-500 focus:outline-none"
        />

        <div className="mt-8 space-y-10">
          {isLoading && <p className="text-white/50 font-inter">Loading...</p>}
          {Object.entries(byCategory).map(([cat, items]) => (
            <section key={cat}>
              <h2 className="font-bebas text-2xl uppercase tracking-widest text-orange-500 mb-3">
                {cat}
              </h2>
              <div className="grid gap-3">
                {items.map((p) => (
                  <div
                    key={p.id}
                    className="flex flex-wrap items-center justify-between gap-4 bg-neutral-900 border border-white/10 px-4 py-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <label
                        title={p.image_url ? "Click or drop to change picture" : "Click or drop to add picture"}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={(e) => {
                          e.preventDefault();
                          const f = e.dataTransfer.files?.[0];
                          if (f) quickUpload(p, f);
                        }}
                        className="group relative h-16 w-16 shrink-0 cursor-pointer overflow-hidden border border-dashed border-white/20 hover:border-orange-500"
                      >
                        {p.image_url ? (
                          <img src={p.image_url} alt="" className="h-full w-full object-cover" />
                        ) : (
                          <div className="grid h-full w-full place-items-center bg-white/5 text-[9px] uppercase tracking-widest text-white/50 font-inter text-center">
                            <Upload className="h-4 w-4 text-orange-500" />
                            Add
                          </div>
                        )}
                        <div className={`absolute inset-0 grid place-items-center bg-black/60 transition-opacity ${rowUploading === p.id ? "opacity-100" : "opacity-0 group-hover:opacity-100"}`}>
                          {rowUploading === p.id ? (
                            <Loader2 className="h-5 w-5 animate-spin text-orange-500" />
                          ) : (
                            <Upload className="h-5 w-5 text-white" />
                          )}
                        </div>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          disabled={rowUploading === p.id}
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) quickUpload(p, f);
                            e.target.value = "";
                          }}
                        />
                      </label>
                      <div className="min-w-0">
                        <div className="font-inter text-sm text-white font-medium truncate">
                          {p.name}{" "}
                          {!p.is_available && (
                            <span className="ml-2 text-[10px] uppercase text-yellow-400">
                              hidden
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-white/50 truncate">
                          {p.description ?? "—"}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-inter font-semibold text-orange-500 text-sm">
                        {fmtPrice(p.price)}
                      </span>
                      <button
                        onClick={() => toggleAvailable(p)}
                        className={`px-2.5 py-1.5 text-[10px] uppercase tracking-widest border font-inter ${p.is_available ? "border-green-500/40 text-green-400" : "border-yellow-500/40 text-yellow-400"}`}
                      >
                        {p.is_available ? "On menu" : "Hidden"}
                      </button>
                      <button
                        onClick={() => openEdit(p)}
                        className="p-2 border border-white/20 hover:border-orange-500"
                        aria-label="Edit"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => remove(p)}
                        className="p-2 border border-white/20 hover:border-red-500 hover:text-red-400"
                        aria-label="Delete"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/80 backdrop-blur-sm p-4">
          <form
            onSubmit={save}
            className="w-full max-w-lg bg-neutral-950 border border-white/10 p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-bebas text-2xl uppercase tracking-widest">
                {editing ? "Edit product" : "New product"}
              </h2>
              <button
                type="button"
                onClick={close}
                aria-label="Close"
                className="text-white/60 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {(
              [
                ["name", "Name", "text", true],
                ["category", "Category", "text", true],
                ["price", "Price (Rs.)", "number", true],
              ] as const
            ).map(([k, label, type, req]) => (
              <label key={k} className="block">
                <span className="text-xs uppercase tracking-widest text-white/60 font-inter">
                  {label}
                </span>
                <input
                  type={type}
                  required={req}
                  step={type === "number" ? "1" : undefined}
                  value={form[k] as string}
                  onChange={(e) => setForm({ ...form, [k]: e.target.value })}
                  className="mt-1 w-full bg-transparent border border-white/20 px-3 py-2.5 text-sm text-white font-inter focus:border-orange-500 focus:outline-none"
                />
              </label>
            ))}

            <div className="block">
              <span className="text-xs uppercase tracking-widest text-white/60 font-inter">
                Product picture
              </span>
              <label
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const f = e.dataTransfer.files?.[0];
                  if (f) handleUpload(f);
                }}
                className="mt-1 flex cursor-pointer items-center gap-4 border-2 border-dashed border-white/20 p-3 hover:border-orange-500 transition-colors"
              >
                {form.image_url ? (
                  <img src={form.image_url} alt="" className="h-20 w-20 object-cover shrink-0" />
                ) : (
                  <div className="h-20 w-20 shrink-0 grid place-items-center bg-white/5">
                    {uploading ? (
                      <Loader2 className="h-6 w-6 animate-spin text-orange-500" />
                    ) : (
                      <ImageIcon className="h-6 w-6 text-white/40" />
                    )}
                  </div>
                )}
                <div className="font-inter text-sm">
                  <div className="flex items-center gap-2 text-white">
                    <Upload className="h-4 w-4 text-orange-500" />
                    {uploading ? "Uploading..." : form.image_url ? "Change picture" : "Upload picture"}
                  </div>
                  <p className="mt-1 text-xs text-white/50">
                    Click to choose from your device, or drag & drop. JPG/PNG/WEBP, max 5 MB.
                  </p>
                </div>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  disabled={uploading}
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleUpload(f);
                    e.target.value = "";
                  }}
                />
              </label>
              <div className="mt-2 flex items-center gap-2">
                <input
                  type="url"
                  placeholder="...or paste an image link (optional)"
                  value={form.image_url}
                  onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                  className="flex-1 bg-transparent border border-white/20 px-3 py-2 text-xs text-white font-inter focus:border-orange-500 focus:outline-none"
                />
                {form.image_url && (
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, image_url: "" })}
                    className="text-[11px] uppercase tracking-widest text-white/50 hover:text-red-400 font-inter"
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>

            <label className="block">
              <span className="text-xs uppercase tracking-widest text-white/60 font-inter">
                Description
              </span>
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="mt-1 w-full bg-transparent border border-white/20 px-3 py-2.5 text-sm text-white font-inter focus:border-orange-500 focus:outline-none"
              />
            </label>

            <label className="flex items-center gap-2 text-sm text-white/80 font-inter">
              <input
                type="checkbox"
                checked={form.is_available}
                onChange={(e) => setForm({ ...form, is_available: e.target.checked })}
              />
              Available on menu
            </label>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={close}
                className="flex-1 border border-white/20 py-3 text-xs uppercase tracking-widest hover:text-white text-white/70 font-inter"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="flex-1 bg-orange-600 py-3 text-xs uppercase tracking-widest hover:bg-orange-700 font-inter disabled:opacity-50"
              >
                {saving ? "Saving..." : editing ? "Save changes" : "Create"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
