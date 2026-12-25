import { supabase } from "./supabase";

// Crée ou met à jour la boutique de l'utilisateur connecté dans Supabase.
// Renvoie null si tout va bien, sinon un message.
export const syncShop = async (shop, phone) => {
  const fail = "Boutique non enregistrée en ligne. Vérifiez votre connexion puis enregistrez-la de nouveau.";
  try {
    const { data: auth } = await supabase.auth.getUser();
    if (!auth?.user) return fail;
    const found = await supabase.from("shops").select("id").eq("owner_id", auth.user.id).maybeSingle();
    if (found.error) return fail;
    let id = found.data?.id;
    if (!id) {
      const country = await supabase.from("countries").select("code").eq("name", shop.country).maybeSingle();
      if (!country.data) return fail;
      const created = await supabase.rpc("create_shop", {
        p_name: shop.name, p_province: shop.province,
        p_phone: phone || "", p_country: country.data.code
      });
      if (created.error) return fail;
      id = created.data;
    }
    const { error } = await supabase.from("shops")
      .update({ name: shop.name, province: shop.province, description: shop.description || "" })
      .eq("id", id);
    return error ? fail : null;
  } catch (e) {
    return fail;
  }
};

const me = async () => (await supabase.auth.getUser()).data?.user;

// Envoie les photos des documents (bucket privé)
export const sendDocs = async (docType, uris) => {
  try {
    const user = await me();
    if (!user) return false;
    const type = docType.startsWith("Carte") ? "carte" : docType.startsWith("Passe") ? "passeport" : "registre";
    for (let i = 0; i < uris.length; i++) {
      const body = await (await fetch(uris[i])).arrayBuffer();
      const { error } = await supabase.storage.from("seller-docs")
        .upload(`${user.id}/${type}-${Date.now()}-${i}.jpg`, body, { contentType: "image/jpeg" });
      if (error) return false;
    }
    return true;
  } catch (e) {
    return false;
  }
};

// État de la demande du vendeur et rôle administrateur
export const accountStatus = async () => {
  const user = await me();
  if (!user) return {};
  const profile = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  const app = await supabase.from("seller_applications").select("status").eq("user_id", user.id)
    .order("created_at", { ascending: false }).limit(1).maybeSingle();
  const docs = await supabase.storage.from("seller-docs").list(user.id);
  return { isAdmin: profile.data?.role === "admin", status: app.data?.status, hasDocs: !!docs.data?.length };
};

/* ---------- Produits ---------- */

// Produits en ligne, au format de l'application (null si la lecture échoue)
export const loadProducts = async (myId) => {
  const user = await me();
  const { data, error } = await supabase.from("products")
    .select("*, shops!shop_id(name,province,owner_id,countries(name)), product_images(storage_path,position)")
    .order("created_at", { ascending: false });
  if (error) return null;
  return data.filter((p) => p.shops).map((p) => ({
    id: p.id,
    online: true,
    name: p.name,
    shop: p.shops.name,
    sellerId: user && p.shops.owner_id === user.id ? myId : p.shops.owner_id,
    sellerVerified: true,
    province: p.shops.province,
    country: p.shops.countries?.name,
    category: p.category,
    price: Number(p.price),
    currency: p.currency,
    emoji: "📦",
    description: p.description || "",
    images: (p.product_images || []).sort((a, b) => a.position - b.position)
      .map((i) => supabase.storage.from("product-images").getPublicUrl(i.storage_path).data.publicUrl),
    views: 0,
    cartAdds: 0,
    available: p.status === "published",
    delivery: { enabled: p.delivery_available, fee: Number(p.delivery_fee), zone: p.delivery_zone || "", days: p.delivery_delay || "" },
    pickup: p.pickup_available
  }));
};

// Ajoute (id absent) ou modifie un produit. Renvoie null, sinon un message.
export const saveProduct = async (p, id) => {
  const fail = "Produit non enregistré. Vérifiez votre connexion et que votre boutique est approuvée.";
  try {
    const user = await me();
    if (!user) return fail;
    const shop = await supabase.from("shops").select("id").eq("owner_id", user.id).maybeSingle();
    if (!shop.data) return fail;

    // Les photos d'abord : un échec ne laisse pas de produit incomplet
    const paths = [];
    for (let i = 0; i < p.images.length; i++) {
      const uri = p.images[i];
      if (uri.includes("/product-images/")) {
        paths.push(uri.split("/product-images/")[1]);
        continue;
      }
      const body = await (await fetch(uri)).arrayBuffer();
      const path = `${user.id}/${Date.now()}-${i}.jpg`;
      const up = await supabase.storage.from("product-images").upload(path, body, { contentType: "image/jpeg" });
      if (up.error) return fail;
      paths.push(path);
    }

    const d = p.delivery || {};
    const row = {
      shop_id: shop.data.id, name: p.name, description: p.description, price: p.price, category: p.category,
      delivery_available: !!d.enabled, delivery_fee: Number(d.fee) || 0,
      delivery_zone: d.zone || null, delivery_delay: d.days || null, pickup_available: !!p.pickup
    };
    const query = id
      ? supabase.from("products").update(row).eq("id", id)
      : supabase.from("products").insert({ ...row, status: "published", stock_quantity: 100 });
    const saved = await query.select("id").single();
    if (saved.error) return fail;

    await supabase.from("product_images").delete().eq("product_id", saved.data.id);
    if (paths.length) {
      const { error } = await supabase.from("product_images")
        .insert(paths.map((storage_path, position) => ({ product_id: saved.data.id, storage_path, position })));
      if (error) return "Produit enregistré, mais sans les photos. Modifiez-le pour les ajouter.";
    }
    return null;
  } catch (e) {
    return fail;
  }
};

export const setAvailability = async (id, available) =>
  !(await supabase.from("products").update({ status: available ? "published" : "draft" }).eq("id", id)).error;

export const removeProduct = async (id) =>
  !(await supabase.from("products").delete().eq("id", id)).error;
