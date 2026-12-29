import React, { useState, useEffect, useMemo } from 'react';
import {
  Search,
  ShoppingCart,
  Menu,
  X,
  Plus,
  Minus,
  Trash2,
  MessageCircle,
  ArrowUp,
  ChevronRight,
  Star,
  Sparkles,
  CheckCircle2,
  ShieldCheck,
  Package,
  LayoutDashboard,
  Tag,
  ClipboardList,
  Settings,
  LogOut,
  Edit3,
  Share2,
  Phone,
  MapPin,
  Clock,
  Info,
  FileText,
  Lock,
  ExternalLink,
  AlertCircle,
  ShoppingBag,
  Image as ImageIcon,
  PlusCircle,
  Filter,
  Eye,
  EyeOff
} from 'lucide-react';
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInAnonymously,
  signInWithCustomToken,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut,
  onAuthStateChanged
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot
} from 'firebase/firestore';
import {
  getStorage,
  ref as storageRef,
  uploadBytes,
  getDownloadURL
} from 'firebase/storage';

// --- KONFIGURASI FIREBASE ---
const firebaseConfig = {
  apiKey: "AIzaSyCFM-GtxoeJCriw7qF-Oeoak18vUZ_NQ9Y",
  authDomain: "sahabat-kita-313.firebaseapp.com",
  projectId: "sahabat-kita-313",
  storageBucket: "sahabat-kita-313.firebasestorage.app",
  messagingSenderId: "448669203723",
  appId: "1:448669203723:web:08b8b254063410cb29760e",
  measurementId: "G-7SF18CJD4V"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);
const appId = typeof __app_id !== 'undefined' ? __app_id : 'sahabat-kita-app';

// --- DATA AWAL (SEED DATA) ---
const DEFAULT_SETTINGS = {
  storeName: 'SAHABAT KITA',
  logoUrl: '',
  bannerImageUrl: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=800&q=80',
  tagline: 'Belanja Mudah, Pilihan Beragam, Pesan Langsung.',
  bannerTitle: 'SELAMAT DATANG DI SAHABAT KITA',
  bannerSubtitle: 'Temukan berbagai pilihan produk menarik dalam satu tempat. Belanja mudah, praktis, dan langsung terhubung dengan kami.',
  whatsappNumber: '6281383237912',
  adminAddress: '',
  serviceHours: 'Setiap Hari, 08.00 - 21.00 WIB',
  storeDescription: 'SAHABAT KITA adalah layanan toko online terpercaya yang menyediakan aneka makanan & minuman, produk digital pilihan, serta aksesories bertuah warisan leluhur. Seluruh pemesanan dilayani secara online dengan respon cepat langsung oleh Admin.',
  shippingInfo: 'Pengiriman tersedia ke seluruh Indonesia melalui ekspedisi terpercaya. Produk digital dikirim langsung melalui WhatsApp atau Email setelah konfirmasi pembayaran.',
  paymentInfo: 'Pembayaran dapat dilakukan melalui Transfer Bank atau E-Wallet setelah pesanan dikonfirmasi oleh Admin melalui WhatsApp.',
  promoText: 'Melayani Pemesanan Secara Online — Konsultasi gratis langsung bersama Admin via WhatsApp!'
};

const DEFAULT_CATEGORIES = [
  { id: 'makanan-minuman', name: 'Makanan & Minuman', description: 'Makanan ringan, siap konsumsi, minuman segar & lainnya.', icon: 'utensils' },
  { id: 'produk-digital', name: 'Produk Digital', description: 'Ebook, panduan digital, file siap pakai & lainnya.', icon: 'file-text' },
  { id: 'aksesories-bertuah', name: 'Aksesories Bertuah', description: 'Gelang, kalung, cincin, aksesories spiritual & warisan leluhur.', icon: 'sparkles' }
];

const DEFAULT_PRODUCTS = [
  {
    id: 'prod-1',
    name: 'Keripik Pisang Coklat Lumer Premium',
    categoryId: 'makanan-minuman',
    price: 25000,
    discountPrice: 20000,
    description: 'Keripik pisang kepok pilihan yang diiris tipis, digoreng renyah, dan dibalut lelehan coklat premium yang manisnya pas. Cocok untuk teman santai atau suguhan keluarga.',
    imageUrl: 'https://images.unsplash.com/photo-1599490659213-e2b9527bd087?auto=format&fit=crop&w=800&q=80',
    stock: 'Tersedia',
    isNew: true,
    isFeatured: true,
    isBestSeller: true,
    variations: ['Original 150g', 'Coklat Lumer 200g', 'Matcha 200g'],
    soldCount: 42
  },
  {
    id: 'prod-2',
    name: 'Minuman Jahe Merah Rempah Alami',
    categoryId: 'makanan-minuman',
    price: 35000,
    discountPrice: 0,
    description: 'Racikan jahe merah murni dengan gula aren asli dan rempah-rempah pilihan. Menghangatkan tubuh dan menjaga daya tahan tubuh setiap hari.',
    imageUrl: 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=800&q=80',
    stock: 'Tersedia',
    isNew: false,
    isFeatured: true,
    isBestSeller: true,
    variations: ['Botol 250ml', 'Isi 2 Botol'],
    soldCount: 28
  },
  {
    id: 'prod-3',
    name: 'Ebook Panduan Bisnis Online dari Nol',
    categoryId: 'produk-digital',
    price: 75000,
    discountPrice: 49000,
    description: 'Panduan lengkap berbentuk PDF yang membahas langkah demi langkah membangun toko online laris menggunakan HP dan WhatsApp. Cocok untuk pemula.',
    imageUrl: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80',
    stock: 'Tersedia',
    isNew: true,
    isFeatured: true,
    isBestSeller: false,
    variations: ['Versi PDF Standar', 'PDF + Template Bonus'],
    soldCount: 65
  },
  {
    id: 'prod-4',
    name: 'Template Kalender & Planner Produktif',
    categoryId: 'produk-digital',
    price: 30000,
    discountPrice: 0,
    description: 'File digital siap cetak dan bisa diedit untuk mengatur jadwal harian, target bulanan, serta pencatatan keuangan pribadi atau usaha kecil.',
    imageUrl: 'https://images.unsplash.com/photo-1517842645767-c639042777db?auto=format&fit=crop&w=800&q=80',
    stock: 'Tersedia',
    isNew: true,
    isFeatured: false,
    isBestSeller: false,
    variations: ['Format PDF', 'Format Canva + PDF'],
    soldCount: 19
  },
  {
    id: 'prod-5',
    name: 'Gelang Kayu Kokka Kaukah Asli',
    categoryId: 'aksesories-bertuah',
    price: 95000,
    discountPrice: 79000,
    description: 'Gelang tradisional dari kayu Kokka pilihan dengan pengerjaan halus. Nyaman dipakai sehari-hari, bernuansa klasik, dan sarat makna warisan leluhur.',
    imageUrl: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=800&q=80',
    stock: 'Tersedia',
    isNew: false,
    isFeatured: true,
    isBestSeller: true,
    variations: ['Coklat Tua 8mm', 'Hitam Elegan 8mm', 'Maroon 6mm'],
    soldCount: 54
  },
  {
    id: 'prod-6',
    name: 'Cincin Batu Alam Energi Tenang',
    categoryId: 'aksesories-bertuah',
    price: 150000,
    discountPrice: 125000,
    description: 'Cincin batu alam pilihan dengan ikatan elegan yang dirancang untuk menambah wibawa dan ketenangan pemakainya. Tersedia berbagai ukuran jari.',
    imageUrl: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=800&q=80',
    stock: 'Tersedia',
    isNew: true,
    isFeatured: true,
    isBestSeller: false,
    variations: ['Size 7', 'Size 8', 'Size 9', 'Size 10'],
    soldCount: 17
  }
];

// --- HELPER FORMAT RUPIAH ---
const formatRupiah = (number) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0
  }).format(number || 0);
};

// --- KOMPONEN UTAMA ---
export default function App() {
  // State Auth & Database
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [products, setProducts] = useState(DEFAULT_PRODUCTS);
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [orders, setOrders] = useState([]);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);

  // State Navigasi & Tampilan
  const [currentView, setCurrentView] = useState('home'); // home, catalog, about, contact, privacy, terms, admin
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('default'); // default, newest, bestseller, featured, price-asc, price-desc
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // State Modal & Drawer
  const [activeProduct, setActiveProduct] = useState(null);
  const [selectedVariation, setSelectedVariation] = useState('');
  const [productQty, setProductQty] = useState(1);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

  // State Keranjang (tersimpan di sesi + opsional state)
  const [cart, setCart] = useState([]);

  // State Checkout Form
  const [checkoutForm, setCheckoutForm] = useState({
    name: '',
    phone: '',
    address: '',
    deliveryMethod: 'Pengiriman Ekspedisi',
    note: ''
  });

  // State Notifikasi Toast & Konfirmasi Kustom
  const [toast, setToast] = useState(null);
  const [confirmDialog, setConfirmDialog] = useState(null);
  const [showScrollTop, setShowScrollTop] = useState(false);

  // State Admin Dashboard
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [showAdminPassword, setShowAdminPassword] = useState(false);
  const [isResettingPassword, setIsResettingPassword] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [adminTab, setAdminTab] = useState('dashboard'); // dashboard, products, categories, orders, settings
  const [editingProduct, setEditingProduct] = useState(null);
  const [isProductFormOpen, setIsProductFormOpen] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryDesc, setNewCategoryDesc] = useState('');
  const [settingsForm, setSettingsForm] = useState(DEFAULT_SETTINGS);

  // State Upload Foto Produk
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  // State Upload Logo Toko
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);

  // State Upload Banner Utama
  const [isUploadingBanner, setIsUploadingBanner] = useState(false);

  // Helper Kompresi Gambar (Agar ringan dan cepat dibuka di HP)
  const compressImageFile = (file, maxWidth = 900, quality = 0.8) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target.result;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);
          canvas.toBlob(
            (blob) => {
              if (blob) {
                resolve({ blob, dataUrl: canvas.toDataURL('image/jpeg', quality) });
              } else {
                reject(new Error('Gagal mengompresi gambar'));
              }
            },
            'image/jpeg',
            quality
          );
        };
        img.onerror = () => reject(new Error('Gagal memuat gambar'));
      };
      reader.onerror = () => reject(new Error('Gagal membaca file'));
    });
  };

  // Handler Pilih & Upload Foto Produk dari Galeri HP
  const handleImageFileSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      showToast('Format foto harus JPG, JPEG, PNG, atau WEBP!', 'error');
      e.target.value = '';
      return;
    }

    setIsUploadingImage(true);
    try {
      const { blob, dataUrl } = await compressImageFile(file);
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
      const fileRef = storageRef(storage, `artifacts/${appId}/products/${Date.now()}_${safeName}.jpg`);

      try {
        await uploadBytes(fileRef, blob, { contentType: 'image/jpeg' });
        const downloadUrl = await getDownloadURL(fileRef);
        setProductForm((prev) => ({ ...prev, imageUrl: downloadUrl }));
        showToast('Foto berhasil diunggah ke cloud storage!');
      } catch (storageErr) {
        setProductForm((prev) => ({ ...prev, imageUrl: dataUrl }));
        showToast('Foto siap disimpan (preview aktif)');
      }
    } catch (err) {
      showToast('Gagal memproses foto produk', 'error');
    } finally {
      setIsUploadingImage(false);
      e.target.value = '';
    }
  };

  // Handler Pilih & Upload Logo Toko dari Galeri HP
  const handleLogoFileSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      showToast('Format logo harus JPG, JPEG, PNG, atau WEBP!', 'error');
      e.target.value = '';
      return;
    }

    setIsUploadingLogo(true);
    try {
      const { blob, dataUrl } = await compressImageFile(file, 400, 0.85);
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
      const fileRef = storageRef(storage, `artifacts/${appId}/settings/logo_${Date.now()}_${safeName}.jpg`);

      try {
        await uploadBytes(fileRef, blob, { contentType: 'image/jpeg' });
        const downloadUrl = await getDownloadURL(fileRef);
        setSettingsForm((prev) => ({ ...prev, logoUrl: downloadUrl }));
        showToast('Logo berhasil diunggah! Klik Simpan Pengaturan.');
      } catch (storageErr) {
        setSettingsForm((prev) => ({ ...prev, logoUrl: dataUrl }));
        showToast('Logo siap disimpan (preview aktif). Klik Simpan Pengaturan.');
      }
    } catch (err) {
      showToast('Gagal memproses foto logo', 'error');
    } finally {
      setIsUploadingLogo(false);
      e.target.value = '';
    }
  };

  // Handler Pilih & Upload Gambar Banner Utama dari Galeri HP
  const handleBannerFileSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      showToast('Format banner harus JPG, JPEG, PNG, atau WEBP!', 'error');
      e.target.value = '';
      return;
    }

    setIsUploadingBanner(true);
    try {
      const { blob, dataUrl } = await compressImageFile(file, 1200, 0.82);
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
      const fileRef = storageRef(storage, `artifacts/${appId}/settings/banner_${Date.now()}_${safeName}.jpg`);

      try {
        await uploadBytes(fileRef, blob, { contentType: 'image/jpeg' });
        const downloadUrl = await getDownloadURL(fileRef);
        setSettingsForm((prev) => ({ ...prev, bannerImageUrl: downloadUrl }));
        showToast('Banner berhasil diunggah! Klik Simpan Pengaturan.');
      } catch (storageErr) {
        setSettingsForm((prev) => ({ ...prev, bannerImageUrl: dataUrl }));
        showToast('Banner siap disimpan (preview aktif). Klik Simpan Pengaturan.');
      }
    } catch (err) {
      showToast('Gagal memproses gambar banner', 'error');
    } finally {
      setIsUploadingBanner(false);
      e.target.value = '';
    }
  };

  // Form Tambah/Edit Produk
  const emptyProductForm = {
    name: '',
    categoryId: 'makanan-minuman',
    price: '',
    discountPrice: '',
    description: '',
    imageUrl: '',
    stock: 'Tersedia',
    isNew: true,
    isFeatured: false,
    isBestSeller: false,
    variationsText: ''
  };
  const [productForm, setProductForm] = useState(emptyProductForm);

  // Helper Toast
  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3200);
  };

  // --- EFEK 1: INISIALISASI AUTH FIREBASE ---
  useEffect(() => {
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (err) {
        console.warn('Auth fallback mode:', err.message);
      } finally {
        setIsLoading(false);
      }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser && !currentUser.isAnonymous && currentUser.email) {
        setIsAdminAuthenticated(true);
      }
    });
    return () => unsubscribe();
  }, []);

  // --- EFEK 2: SINKRONISASI DATA FIRESTORE (Langsung tampil untuk semua pengunjung) ---
  useEffect(() => {
    // 1. Produk
    const prodCol = collection(db, 'artifacts', appId, 'public', 'data', 'products');
    const unsubProd = onSnapshot(
      prodCol,
      (snapshot) => {
        if (!snapshot.empty) {
          const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
          setProducts(list);
        }
      },
      (err) => console.warn('Firestore products error:', err.message)
    );

    // 2. Kategori
    const catCol = collection(db, 'artifacts', appId, 'public', 'data', 'categories');
    const unsubCat = onSnapshot(
      catCol,
      (snapshot) => {
        if (!snapshot.empty) {
          const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
          setCategories(list);
        }
      },
      (err) => console.warn('Firestore categories error:', err.message)
    );

    // 3. Pesanan
    const ordCol = collection(db, 'artifacts', appId, 'public', 'data', 'orders');
    const unsubOrd = onSnapshot(
      ordCol,
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        setOrders(list);
      },
      (err) => console.warn('Firestore orders error:', err.message)
    );

    // 4. Pengaturan Toko
    const setDocRef = doc(db, 'artifacts', appId, 'public', 'data', 'settings', 'store');
    const unsubSet = onSnapshot(
      setDocRef,
      (snapshot) => {
        if (snapshot.exists()) {
          const data = { ...DEFAULT_SETTINGS, ...snapshot.data() };
          setSettings(data);
          setSettingsForm(data);
        }
      },
      (err) => console.warn('Firestore settings error:', err.message)
    );

    return () => {
      unsubProd();
      unsubCat();
      unsubOrd();
      unsubSet();
    };
  }, [user]);

  // --- EFEK 3: SCROLL TO TOP VISIBILITY ---
  useEffect(() => {
    const handleScroll = () => setShowScrollTop(window.scrollY > 300);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // --- LOGIKA KERANJANG ---
  const addToCart = (product, qty = 1, variation = '') => {
    const chosenVar = variation || (product.variations && product.variations[0]) || 'Standar';
    const unitPrice = product.discountPrice > 0 ? product.discountPrice : product.price;

    setCart((prev) => {
      const idx = prev.findIndex((item) => item.id === product.id && item.variation === chosenVar);
      if (idx > -1) {
        const updated = [...prev];
        updated[idx].qty += qty;
        return updated;
      }
      return [
        ...prev,
        {
          id: product.id,
          name: product.name,
          imageUrl: product.imageUrl,
          price: unitPrice,
          variation: chosenVar,
          qty
        }
      ];
    });
    showToast(`${product.name} berhasil dimasukkan ke keranjang!`);
  };

  const updateCartQty = (index, delta) => {
    setCart((prev) => {
      const updated = [...prev];
      const nextQty = updated[index].qty + delta;
      if (nextQty <= 0) {
        updated.splice(index, 1);
      } else {
        updated[index].qty = nextQty;
      }
      return updated;
    });
  };

  const removeFromCart = (index) => {
    setCart((prev) => prev.filter((_, i) => i !== index));
    showToast('Produk dihapus dari keranjang', 'info');
  };

  const cartCount = useMemo(() => cart.reduce((acc, item) => acc + item.qty, 0), [cart]);
  const cartSubtotal = useMemo(() => cart.reduce((acc, item) => acc + item.price * item.qty, 0), [cart]);

  // --- FILTER & SORTING PRODUK ---
  const filteredProducts = useMemo(() => {
    let list = [...products];

    if (selectedCategory !== 'all') {
      list = list.filter((p) => p.categoryId === selectedCategory);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          (p.description && p.description.toLowerCase().includes(q))
      );
    }

    switch (sortBy) {
      case 'price-asc':
        list.sort((a, b) => (a.discountPrice || a.price) - (b.discountPrice || b.price));
        break;
      case 'price-desc':
        list.sort((a, b) => (b.discountPrice || b.price) - (a.discountPrice || a.price));
        break;
      case 'newest':
        list.sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0));
        break;
      case 'bestseller':
        list.sort((a, b) => (b.soldCount || 0) - (a.soldCount || 0));
        break;
      case 'featured':
        list.sort((a, b) => (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0));
        break;
      default:
        break;
    }

    return list;
  }, [products, selectedCategory, searchQuery, sortBy]);

  // --- CHECKOUT WHATSAPP ---
  const handleCheckoutSubmit = async (e) => {
    e.preventDefault();
    if (!checkoutForm.name.trim() || !checkoutForm.phone.trim()) {
      showToast('Mohon lengkapi Nama dan Nomor WhatsApp Anda', 'error');
      return;
    }

    const orderItemsText = cart
      .map(
        (item, i) =>
          `${i + 1}. ${item.name} (${item.variation})\n   Jumlah: ${item.qty}\n   Harga: ${formatRupiah(item.price * item.qty)}`
      )
      .join('\n\n');

    const waMessage = `HALO ${settings.storeName}.

Saya ingin melakukan pemesanan:

Nama: ${checkoutForm.name}
Nomor HP: ${checkoutForm.phone}
Metode: ${checkoutForm.deliveryMethod}
Alamat: ${checkoutForm.address || '-'}

DAFTAR PESANAN:
${orderItemsText}

Subtotal: ${formatRupiah(cartSubtotal)}
Ongkos kirim: Menunggu konfirmasi
Total sementara: ${formatRupiah(cartSubtotal)}

Catatan: ${checkoutForm.note || '-'}

Mohon konfirmasi ketersediaan produk dan cara pembayarannya.
Terima kasih.`;

    const orderData = {
      customerName: checkoutForm.name,
      customerPhone: checkoutForm.phone,
      address: checkoutForm.address || '-',
      deliveryMethod: checkoutForm.deliveryMethod,
      note: checkoutForm.note || '-',
      items: cart,
      subtotal: cartSubtotal,
      status: 'Pesanan Baru',
      createdAt: Date.now()
    };

    try {
      const ordCol = collection(db, 'artifacts', appId, 'public', 'data', 'orders');
      const docRef = await addDoc(ordCol, orderData);
      setOrders((prev) => [{ id: docRef.id, ...orderData }, ...prev]);
    } catch (err) {
      console.warn('Gagal menyimpan pesanan ke Firestore:', err.message);
      setOrders((prev) => [{ id: `ord-${Date.now()}`, ...orderData }, ...prev]);
    }

    const encodedMsg = encodeURIComponent(waMessage);
    const cleanPhone = (settings.whatsappNumber || '6281383237912').replace(/\D/g, '');
    const waUrl = `https://wa.me/${cleanPhone}?text=${encodedMsg}`;

    window.open(waUrl, '_blank', 'noopener,noreferrer');
    setCart([]);
    setIsCheckoutOpen(false);
    setIsCartOpen(false);
    setCheckoutForm({
      name: '',
      phone: '',
      address: '',
      deliveryMethod: 'Pengiriman Ekspedisi',
      note: ''
    });
    showToast('Pesanan diarahkan ke WhatsApp Admin!');
  };

  // --- SHARE PRODUK KE WHATSAPP ---
  const shareProductWA = (product) => {
    const price = product.discountPrice > 0 ? product.discountPrice : product.price;
    const storeUrl = window.location.origin;
    const text = `Lihat produk menarik dari ${settings.storeName}:\n*${product.name}*\nHarga: ${formatRupiah(price)}\n\nPesan langsung di:\n${storeUrl}`;
    const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  // --- BAGIKAN TOKO (WEB SHARE API / WHATSAPP / SALIN LINK) ---
  const handleShareStore = async () => {
    const storeUrl = window.location.origin;
    const shareText = `Belanja mudah & praktis di *${settings.storeName}*!\nLayanan Toko Online — Melayani Pemesanan Secara Online.\n\nLihat katalog produk kami di:\n${storeUrl}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: settings.storeName,
          text: `${settings.storeName} - Melayani Pemesanan Secara Online. Belanja mudah, pilihan beragam, pesan langsung via WhatsApp!`,
          url: storeUrl
        });
        showToast('Terima kasih telah membagikan toko kami!');
        return;
      } catch (err) {
        if (err.name === 'AbortError') return;
      }
    }

    // Fallback: buka WhatsApp share & salin tautan
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(storeUrl);
        showToast('Link toko disalin! Membuka WhatsApp...');
      } catch (e) {
        // abaikan jika tidak diizinkan
      }
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(shareText)}`, '_blank', 'noopener,noreferrer');
  };

  // --- FUNGSI ADMIN: PRODUK ---
  const openAddProduct = () => {
    setEditingProduct(null);
    setProductForm({
      ...emptyProductForm,
      categoryId: categories[0]?.id || 'makanan-minuman'
    });
    setIsProductFormOpen(true);
  };

  const openEditProduct = (product) => {
    setEditingProduct(product);
    setProductForm({
      name: product.name || '',
      categoryId: product.categoryId || 'makanan-minuman',
      price: product.price || '',
      discountPrice: product.discountPrice || '',
      description: product.description || '',
      imageUrl: product.imageUrl || '',
      stock: product.stock || 'Tersedia',
      isNew: !!product.isNew,
      isFeatured: !!product.isFeatured,
      isBestSeller: !!product.isBestSeller,
      variationsText: (product.variations || []).join(', ')
    });
    setIsProductFormOpen(true);
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    if (!productForm.name.trim() || !productForm.price) {
      showToast('Nama produk dan harga wajib diisi!', 'error');
      return;
    }

    const variations = productForm.variationsText
      ? productForm.variationsText.split(',').map((s) => s.trim()).filter(Boolean)
      : ['Standar'];

    const payload = {
      name: productForm.name.trim(),
      categoryId: productForm.categoryId,
      price: Number(productForm.price),
      discountPrice: Number(productForm.discountPrice) || 0,
      description: productForm.description.trim(),
      imageUrl: productForm.imageUrl.trim() || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80',
      stock: productForm.stock,
      isNew: productForm.isNew,
      isFeatured: productForm.isFeatured,
      isBestSeller: productForm.isBestSeller,
      variations,
      soldCount: editingProduct ? (editingProduct.soldCount || 0) : 0
    };

    try {
      if (user) {
        if (editingProduct) {
          const ref = doc(db, 'artifacts', appId, 'public', 'data', 'products', editingProduct.id);
          await setDoc(ref, payload, { merge: true });
        } else {
          const col = collection(db, 'artifacts', appId, 'public', 'data', 'products');
          await addDoc(col, payload);
        }
      } else {
        if (editingProduct) {
          setProducts((prev) => prev.map((p) => (p.id === editingProduct.id ? { ...p, ...payload } : p)));
        } else {
          setProducts((prev) => [{ id: `prod-${Date.now()}`, ...payload }, ...prev]);
        }
      }
      showToast(editingProduct ? 'Produk berhasil diperbarui!' : 'Produk baru berhasil ditambahkan!');
      setIsProductFormOpen(false);
    } catch (err) {
      showToast('Gagal menyimpan produk ke database', 'error');
    }
  };

  const confirmDeleteProduct = (product) => {
    setConfirmDialog({
      title: 'Hapus Produk?',
      message: `Apakah Anda yakin ingin menghapus "${product.name}" secara permanen?`,
      onConfirm: async () => {
        try {
          if (user) {
            await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'products', product.id));
          }
          setProducts((prev) => prev.filter((p) => p.id !== product.id));
          showToast('Produk berhasil dihapus');
        } catch (err) {
          showToast('Gagal menghapus produk', 'error');
        }
        setConfirmDialog(null);
      }
    });
  };

  // --- FUNGSI ADMIN: KATEGORI ---
  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;
    const payload = {
      name: newCategoryName.trim(),
      description: newCategoryDesc.trim() || 'Pilihan produk terbaik.',
      icon: 'tag'
    };
    try {
      if (user) {
        await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'categories'), payload);
      } else {
        setCategories((prev) => [...prev, { id: `cat-${Date.now()}`, ...payload }]);
      }
      setNewCategoryName('');
      setNewCategoryDesc('');
      showToast('Kategori berhasil ditambahkan!');
    } catch (err) {
      showToast('Gagal menambah kategori', 'error');
    }
  };

  const confirmDeleteCategory = (cat) => {
    setConfirmDialog({
      title: 'Hapus Kategori?',
      message: `Hapus kategori "${cat.name}"?`,
      onConfirm: async () => {
        try {
          if (user) {
            await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'categories', cat.id));
          }
          setCategories((prev) => prev.filter((c) => c.id !== cat.id));
          showToast('Kategori dihapus');
        } catch (err) {
          showToast('Gagal menghapus kategori', 'error');
        }
        setConfirmDialog(null);
      }
    });
  };

  // --- FUNGSI ADMIN: PESANAN ---
  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      if (user) {
        await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'orders', orderId), { status: newStatus });
      }
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o)));
      showToast(`Status pesanan diubah menjadi "${newStatus}"`);
    } catch (err) {
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o)));
      showToast(`Status pesanan diubah menjadi "${newStatus}"`);
    }
  };

  // --- FUNGSI ADMIN: PENGATURAN TOKO ---
  const handleSaveSettings = async (e) => {
    e.preventDefault();
    try {
      if (user) {
        await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'settings', 'store'), settingsForm, { merge: true });
      }
      setSettings(settingsForm);
      showToast('Pengaturan toko berhasil disimpan!');
    } catch (err) {
      setSettings(settingsForm);
      showToast('Pengaturan toko berhasil disimpan!');
    }
  };

  // --- LOGIN ADMIN EMAIL & PASSWORD (FIREBASE AUTH) ---
  const handleAdminLogin = async (e) => {
    e.preventDefault();
    if (!adminEmail.trim() || !adminPassword.trim()) {
      showToast('Masukkan Email dan Password Admin!', 'error');
      return;
    }

    setIsLoggingIn(true);
    try {
      await signInWithEmailAndPassword(auth, adminEmail.trim(), adminPassword);
      setIsAdminAuthenticated(true);
      setAdminPassword('');
      showToast('Berhasil masuk ke Dashboard Owner!');
    } catch (err) {
      if (firebaseConfig.apiKey === 'demo-key') {
        setIsAdminAuthenticated(true);
        setAdminPassword('');
        showToast('Mode Demo Aktif: Masuk sebagai Owner');
      } else {
        showToast('Email atau Password salah! Pastikan akun sudah dibuat di Firebase Auth.', 'error');
      }
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleAdminLogout = async () => {
    try {
      await signOut(auth);
      await signInAnonymously(auth);
    } catch (err) {
      console.warn('Logout fallback:', err.message);
    }
    setIsAdminAuthenticated(false);
    showToast('Anda telah keluar dari Dashboard Owner', 'info');
  };

  // --- LUPA PASSWORD ADMIN (FIREBASE AUTH) ---
  const handleForgotPassword = async () => {
    if (!adminEmail.trim()) {
      showToast('Masukkan Email Admin terlebih dahulu, lalu klik Lupa Password.', 'error');
      return;
    }

    setIsResettingPassword(true);
    try {
      if (firebaseConfig.apiKey === 'demo-key') {
        showToast('Mode Demo: Tautan reset password dikirim ke ' + adminEmail.trim());
      } else {
        await sendPasswordResetEmail(auth, adminEmail.trim());
        showToast('Tautan reset password telah dikirim ke email Anda. Silakan cek inbox/spam.');
      }
    } catch (err) {
      showToast('Gagal mengirim reset password. Pastikan email sudah terdaftar.', 'error');
    } finally {
      setIsResettingPassword(false);
    }
  };

  // --- HELPER NAVIGASI ---
  const openCategory = (catId) => {
    setSelectedCategory(catId);
    setCurrentView('catalog');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openProductModal = (product) => {
    setActiveProduct(product);
    setSelectedVariation((product.variations && product.variations[0]) || 'Standar');
    setProductQty(1);
  };

  const getCategoryName = (catId) => {
    const found = categories.find((c) => c.id === catId);
    return found ? found.name : 'Umum';
  };

  // --- KOMPONEN KARTU PRODUK ---
  const ProductCard = ({ product }) => {
    const hasDiscount = product.discountPrice > 0 && product.discountPrice < product.price;
    return (
      <div className="group bg-white rounded-2xl border border-[#e6ebe6] overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 flex flex-col">
        <div
          className="relative aspect-square bg-[#f4f7f4] overflow-hidden cursor-pointer"
          onClick={() => openProductModal(product)}
        >
          <img
            src={product.imageUrl}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
          <div className="absolute top-2.5 left-2.5 flex flex-col gap-1.5">
            {product.isNew && (
              <span className="bg-[#5f7a68] text-white text-[10px] font-semibold px-2.5 py-0.5 rounded-full shadow-sm">
                BARU
              </span>
            )}
            {product.isFeatured && (
              <span className="bg-[#c9a84c] text-white text-[10px] font-semibold px-2.5 py-0.5 rounded-full shadow-sm">
                UNGGULAN
              </span>
            )}
            {product.stock === 'Habis' && (
              <span className="bg-red-600 text-white text-[10px] font-semibold px-2.5 py-0.5 rounded-full shadow-sm">
                HABIS
              </span>
            )}
          </div>
          {hasDiscount && (
            <span className="absolute top-2.5 right-2.5 bg-white/95 text-[#b48a28] text-[10px] font-bold px-2 py-0.5 rounded-full border border-[#e8d9a6]">
              HEMAT
            </span>
          )}
        </div>

        <div className="p-3.5 sm:p-4 flex flex-col flex-grow">
          <span className="text-[11px] font-medium text-[#708a79] mb-1">
            {getCategoryName(product.categoryId)}
          </span>
          <h3
            onClick={() => openProductModal(product)}
            className="text-sm sm:text-[15px] font-semibold text-gray-800 line-clamp-2 cursor-pointer hover:text-[#4f6d59] transition-colors mb-2"
          >
            {product.name}
          </h3>

          <div className="mt-auto">
            <div className="flex items-baseline gap-2 mb-3">
              <span className="text-base font-bold text-[#3f5948]">
                {formatRupiah(hasDiscount ? product.discountPrice : product.price)}
              </span>
              {hasDiscount && (
                <span className="text-xs text-gray-400 line-through">
                  {formatRupiah(product.price)}
                </span>
              )}
            </div>

            <button
              disabled={product.stock === 'Habis'}
              onClick={() => addToCart(product, 1)}
              className={`w-full py-2.5 px-3 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-all ${
                product.stock === 'Habis'
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  : 'bg-[#5f7a68] hover:bg-[#4c6354] text-white shadow-sm active:scale-[0.98]'
              }`}
            >
              <ShoppingCart className="w-4 h-4" />
              {product.stock === 'Habis' ? 'Stok Habis' : 'Tambah Keranjang'}
            </button>
          </div>
        </div>
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#f8faf8] flex flex-col items-center justify-center p-4">
        <div className="w-12 h-12 rounded-full border-4 border-[#dce5df] border-t-[#5f7a68] animate-spin mb-4" />
        <p className="text-sm font-medium text-[#5f7a68]">Memuat {settings.storeName}...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fafbf9] text-gray-800 flex flex-col font-sans selection:bg-[#5f7a68]/20">
      {/* --- PROMO BAR --- */}
      {settings.promoText && currentView !== 'admin' && (
        <div className="bg-[#4b6353] text-white text-center text-xs py-2 px-4 font-medium tracking-wide">
          {settings.promoText}
        </div>
      )}

      {/* --- HEADER --- */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#e5ece7] shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 gap-3">
            {/* Logo */}
            <button
              onClick={() => {
                setCurrentView('home');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="flex items-center gap-2 text-left shrink-0"
            >
              {settings.logoUrl ? (
                <img
                  src={settings.logoUrl}
                  alt={settings.storeName}
                  className="w-9 h-9 rounded-xl object-cover border border-[#dce5df] shadow-sm bg-white"
                />
              ) : (
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#5f7a68] to-[#3f5948] flex items-center justify-center text-white shadow-sm">
                  <ShoppingBag className="w-5 h-5 text-[#f0dca0]" />
                </div>
              )}
              <div className="hidden sm:block">
                <h1 className="text-base font-bold tracking-tight text-[#2f4236] leading-none">
                  {settings.storeName}
                </h1>
                <p className="text-[10px] text-[#7c9484] mt-0.5 font-medium">Layanan Toko Online</p>
              </div>
            </button>

            {/* Search Bar */}
            {currentView !== 'admin' && (
              <div className="flex-1 max-w-md mx-1">
                <div className="relative">
                  <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Cari produk di Sahabat Kita..."
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      if (currentView !== 'catalog' && e.target.value.trim()) {
                        setCurrentView('catalog');
                      }
                    }}
                    className="w-full pl-9 pr-4 py-2 text-sm bg-[#f4f7f5] border border-transparent focus:border-[#5f7a68] focus:bg-white rounded-full outline-none transition-all"
                  />
                </div>
              </div>
            )}

            {/* Right Actions */}
            <div className="flex items-center gap-1.5 sm:gap-2">
              {currentView !== 'admin' && (
                <button
                  onClick={handleShareStore}
                  className="p-2 rounded-xl text-[#4f6d59] hover:bg-[#f0f5f2] transition-colors"
                  title="Bagikan Toko"
                  aria-label="Bagikan Toko"
                >
                  <Share2 className="w-4 h-4" />
                </button>
              )}

              <button
                onClick={() => setCurrentView(currentView === 'admin' ? 'home' : 'admin')}
                className={`p-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                  currentView === 'admin'
                    ? 'bg-[#5f7a68] text-white'
                    : 'text-[#4f6d59] hover:bg-[#f0f5f2]'
                }`}
                title="Dashboard Admin"
              >
                <LayoutDashboard className="w-4 h-4" />
                <span className="hidden md:inline">Admin</span>
              </button>

              {currentView !== 'admin' && (
                <button
                  onClick={() => setIsCartOpen(true)}
                  className="relative p-2.5 rounded-xl bg-[#f0f5f2] hover:bg-[#e3ede7] text-[#3f5948] transition-colors"
                  aria-label="Keranjang Belanja"
                >
                  <ShoppingCart className="w-5 h-5" />
                  {cartCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-[#c9a84c] text-white text-[10px] font-bold min-w-[18px] h-[18px] px-1 rounded-full flex items-center justify-center shadow">
                      {cartCount}
                    </span>
                  )}
                </button>
              )}

              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="p-2 rounded-xl text-gray-600 hover:bg-gray-100 sm:hidden"
                aria-label="Menu"
              >
                {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Desktop Nav Bar */}
          {currentView !== 'admin' && (
            <nav className="hidden sm:flex items-center gap-6 py-2.5 border-t border-[#f0f4f1] text-xs font-medium text-gray-600">
              <button
                onClick={() => setCurrentView('home')}
                className={`hover:text-[#4f6d59] ${currentView === 'home' ? 'text-[#4f6d59] font-bold' : ''}`}
              >
                Beranda
              </button>
              <button
                onClick={() => openCategory('all')}
                className={`hover:text-[#4f6d59] ${currentView === 'catalog' && selectedCategory === 'all' ? 'text-[#4f6d59] font-bold' : ''}`}
              >
                Semua Produk
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => openCategory(cat.id)}
                  className={`hover:text-[#4f6d59] ${currentView === 'catalog' && selectedCategory === cat.id ? 'text-[#4f6d59] font-bold' : ''}`}
                >
                  {cat.name}
                </button>
              ))}
              <button
                onClick={() => setCurrentView('about')}
                className={`ml-auto hover:text-[#4f6d59] ${currentView === 'about' ? 'text-[#4f6d59] font-bold' : ''}`}
              >
                Tentang Kami
              </button>
              <button
                onClick={() => setCurrentView('contact')}
                className={`hover:text-[#4f6d59] ${currentView === 'contact' ? 'text-[#4f6d59] font-bold' : ''}`}
              >
                Kontak
              </button>
            </nav>
          )}
        </div>

        {/* Mobile Drawer Menu */}
        {isMobileMenuOpen && (
          <div className="sm:hidden bg-white border-t border-gray-100 px-4 py-3 space-y-2 shadow-lg">
            <button
              onClick={() => { setCurrentView('home'); setIsMobileMenuOpen(false); }}
              className="block w-full text-left py-2 text-sm font-medium text-gray-700"
            >
              Beranda
            </button>
            <button
              onClick={() => { openCategory('all'); setIsMobileMenuOpen(false); }}
              className="block w-full text-left py-2 text-sm font-medium text-gray-700"
            >
              Semua Produk
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => { openCategory(cat.id); setIsMobileMenuOpen(false); }}
                className="block w-full text-left py-2 text-sm text-gray-600 pl-3 border-l-2 border-[#dce5df]"
              >
                {cat.name}
              </button>
            ))}
            <div className="pt-2 border-t border-gray-100 flex flex-col gap-2">
              <button
                onClick={() => { setCurrentView('about'); setIsMobileMenuOpen(false); }}
                className="block w-full text-left py-1.5 text-sm text-gray-600"
              >
                Tentang Toko
              </button>
              <button
                onClick={() => { setCurrentView('contact'); setIsMobileMenuOpen(false); }}
                className="block w-full text-left py-1.5 text-sm text-gray-600"
              >
                Hubungi Admin
              </button>
              <button
                onClick={() => { handleShareStore(); setIsMobileMenuOpen(false); }}
                className="flex items-center gap-2 w-full text-left py-1.5 text-sm font-semibold text-[#5f7a68]"
              >
                <Share2 className="w-4 h-4" /> Bagikan Toko
              </button>
            </div>
          </div>
        )}
      </header>

      {/* --- KONTEN UTAMA --- */}
      <main className="flex-grow">
        {/* ==================== HALAMAN BERANDA ==================== */}
        {currentView === 'home' && (
          <div className="space-y-12 pb-16">
            {/* Banner Utama */}
            <section className="relative bg-gradient-to-br from-[#eef4f0] via-white to-[#f6f1e2] border-b border-[#e5ece7] overflow-hidden">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 flex flex-col md:flex-row items-center gap-10">
                <div className="flex-1 text-center md:text-left space-y-5">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-[#dce5df] text-xs font-semibold text-[#5f7a68] shadow-sm">
                    {settings.logoUrl ? (
                      <img src={settings.logoUrl} alt="" className="w-4 h-4 rounded-full object-cover" />
                    ) : (
                      <Sparkles className="w-3.5 h-3.5 text-[#c9a84c]" />
                    )}
                    Layanan Toko Online • Melayani Pemesanan Secara Online
                  </div>
                  <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#2a3c31] leading-tight tracking-tight">
                    {settings.bannerTitle}
                  </h2>
                  <p className="text-sm sm:text-base text-gray-600 max-w-xl mx-auto md:mx-0 leading-relaxed">
                    {settings.bannerSubtitle}
                  </p>
                  <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 pt-2">
                    <button
                      onClick={() => openCategory('all')}
                      className="px-7 py-3.5 rounded-full bg-[#5f7a68] hover:bg-[#4b6353] text-white font-semibold text-sm shadow-md hover:shadow-lg transition-all flex items-center gap-2"
                    >
                      LIHAT PRODUK
                      <ChevronRight className="w-4 h-4" />
                    </button>
                    <a
                      href={`https://wa.me/${settings.whatsappNumber.replace(/\D/g, '')}`}
                      target="_blank"
                      rel="noreferrer"
                      className="px-6 py-3.5 rounded-full bg-white border border-[#c9d6cd] hover:border-[#5f7a68] text-[#3f5948] font-semibold text-sm transition-all flex items-center gap-2"
                    >
                      <MessageCircle className="w-4 h-4 text-[#25D366]" />
                      HUBUNGI ADMIN
                    </a>
                    <button
                      onClick={handleShareStore}
                      className="px-5 py-3.5 rounded-full bg-[#f0f5f2] hover:bg-[#e3ede7] text-[#3f5948] font-semibold text-sm transition-all flex items-center gap-2"
                    >
                      <Share2 className="w-4 h-4" />
                      BAGIKAN TOKO
                    </button>
                  </div>
                </div>
                <div className="w-full max-w-sm md:max-w-md relative">
                  <div className="aspect-square rounded-3xl overflow-hidden shadow-xl border-4 border-white bg-[#e8efe9]">
                    <img
                      src={settings.bannerImageUrl || 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=800&q=80'}
                      alt="Belanja di Sahabat Kita"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              </div>
            </section>

            {/* Kategori Produk */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex items-end justify-between mb-6">
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold text-[#2a3c31]">Kategori Pilihan</h2>
                  <p className="text-xs sm:text-sm text-gray-500 mt-1">Temukan produk sesuai kebutuhan Anda</p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => openCategory(cat.id)}
                    className="group text-left p-6 rounded-2xl bg-white border border-[#e6ebe6] hover:border-[#5f7a68] shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
                  >
                    <div className="w-12 h-12 rounded-2xl bg-[#f0f5f2] group-hover:bg-[#5f7a68] text-[#5f7a68] group-hover:text-white flex items-center justify-center transition-colors mb-4">
                      {cat.id === 'produk-digital' ? (
                        <FileText className="w-6 h-6" />
                      ) : cat.id === 'aksesories-bertuah' ? (
                        <Sparkles className="w-6 h-6" />
                      ) : (
                        <ShoppingBag className="w-6 h-6" />
                      )}
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-[#2f4236] group-hover:text-[#4b6353]">{cat.name}</h3>
                      <p className="text-xs sm:text-sm text-gray-500 mt-1.5 leading-relaxed">{cat.description}</p>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#5f7a68] mt-4">
                      Jelajahi Produk <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  </button>
                ))}
              </div>
            </section>

            {/* Produk Unggulan */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex items-end justify-between mb-6">
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold text-[#2a3c31]">Produk Unggulan</h2>
                  <p className="text-xs sm:text-sm text-gray-500 mt-1">Rekomendasi pilihan terbaik dari Admin</p>
                </div>
                <button
                  onClick={() => { setSortBy('featured'); openCategory('all'); }}
                  className="text-xs sm:text-sm font-semibold text-[#5f7a68] hover:underline flex items-center gap-1"
                >
                  Lihat Semua <ChevronRight className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
                {products.filter((p) => p.isFeatured).slice(0, 4).map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </section>

            {/* Produk Terbaru */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex items-end justify-between mb-6">
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold text-[#2a3c31]">Produk Terbaru</h2>
                  <p className="text-xs sm:text-sm text-gray-500 mt-1">Koleksi yang baru saja hadir di toko kami</p>
                </div>
                <button
                  onClick={() => { setSortBy('newest'); openCategory('all'); }}
                  className="text-xs sm:text-sm font-semibold text-[#5f7a68] hover:underline flex items-center gap-1"
                >
                  Lihat Semua <ChevronRight className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
                {products.filter((p) => p.isNew).slice(0, 4).map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </section>

            {/* Keunggulan Toko */}
            <section className="bg-[#f2f6f3] border-y border-[#e4ebe6] py-12">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center max-w-2xl mx-auto mb-10">
                  <h2 className="text-xl sm:text-2xl font-bold text-[#2a3c31]">Mengapa Belanja di {settings.storeName}?</h2>
                </div>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                  {[
                    { icon: CheckCircle2, title: 'Pemesanan Praktis', desc: 'Cukup pilih produk dan kirim langsung ke WhatsApp tanpa perlu daftar akun.' },
                    { icon: Package, title: 'Layanan Toko Online', desc: 'Melayani pemesanan secara online dari mana saja dengan pengiriman terpercaya.' },
                    { icon: MessageCircle, title: 'Konsultasi via WhatsApp', desc: 'Tanya stok, detail produk, atau pengiriman dengan respon ramah.' },
                    { icon: ShieldCheck, title: 'Pelayanan Langsung Admin', desc: 'Setiap pesanan diproses dan dikonfirmasi langsung oleh Admin resmi.' }
                  ].map((item, idx) => (
                    <div key={idx} className="bg-white p-5 rounded-2xl border border-[#e6ebe6] text-center">
                      <div className="w-11 h-11 mx-auto rounded-full bg-[#eef4f0] text-[#5f7a68] flex items-center justify-center mb-3">
                        <item.icon className="w-5 h-5" />
                      </div>
                      <h3 className="text-sm font-bold text-[#2f4236]">{item.title}</h3>
                      <p className="text-xs text-gray-500 mt-1.5 leading-relaxed">{item.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </div>
        )}

        {/* ==================== HALAMAN KATALOG ==================== */}
        {currentView === 'catalog' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-20">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div>
                <h2 className="text-2xl font-bold text-[#2a3c31]">
                  {selectedCategory === 'all' ? 'Semua Produk' : getCategoryName(selectedCategory)}
                </h2>
                <p className="text-xs sm:text-sm text-gray-500 mt-1">
                  Menampilkan {filteredProducts.length} produk tersedia
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="text-xs sm:text-sm bg-white border border-[#dce5df] rounded-xl px-3.5 py-2.5 outline-none focus:border-[#5f7a68] font-medium text-gray-700"
                >
                  <option value="default">Urutan Standar</option>
                  <option value="newest">Produk Terbaru</option>
                  <option value="bestseller">Produk Terlaris</option>
                  <option value="featured">Produk Unggulan</option>
                  <option value="price-asc">Harga Termurah</option>
                  <option value="price-desc">Harga Tertinggi</option>
                </select>
              </div>
            </div>

            {/* Filter Chips Kategori */}
            <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-6 scrollbar-hide">
              <button
                onClick={() => setSelectedCategory('all')}
                className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                  selectedCategory === 'all'
                    ? 'bg-[#5f7a68] text-white shadow-sm'
                    : 'bg-white border border-[#dce5df] text-gray-600 hover:border-[#5f7a68]'
                }`}
              >
                Semua
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                    selectedCategory === cat.id
                      ? 'bg-[#5f7a68] text-white shadow-sm'
                      : 'bg-white border border-[#dce5df] text-gray-600 hover:border-[#5f7a68]'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>

            {/* Grid Produk */}
            {filteredProducts.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
                {filteredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              <div className="text-center py-20 bg-white rounded-3xl border border-[#e6ebe6]">
                <Search className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <h3 className="text-lg font-bold text-gray-700">Produk tidak ditemukan</h3>
                <p className="text-sm text-gray-500 mt-1 mb-5">
                  Coba gunakan kata kunci pencarian lain atau pilih kategori berbeda.
                </p>
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('all');
                    setSortBy('default');
                  }}
                  className="px-5 py-2.5 rounded-full bg-[#5f7a68] text-white text-sm font-semibold"
                >
                  Tampilkan Semua Produk
                </button>
              </div>
            )}
          </div>
        )}

        {/* ==================== HALAMAN INFORMASI (TENTANG / KONTAK / PRIVASI / SYARAT) ==================== */}
        {['about', 'contact', 'privacy', 'terms'].includes(currentView) && (
          <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
            <div className="bg-white rounded-3xl border border-[#e6ebe6] p-6 sm:p-10 shadow-sm space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#5f7a68] bg-[#f0f5f2] px-3 py-1 rounded-full mb-2">
                    <ShieldCheck className="w-3.5 h-3.5" /> Layanan Toko Online
                  </span>
                  <h2 className="text-2xl font-bold text-[#2a3c31]">
                    {currentView === 'about' && `Tentang ${settings.storeName}`}
                    {currentView === 'contact' && 'Hubungi Admin Resmi'}
                    {currentView === 'privacy' && 'Kebijakan Privasi'}
                    {currentView === 'terms' && 'Syarat & Ketentuan'}
                  </h2>
                </div>
              </div>

              {currentView === 'about' && (
                <div className="space-y-4 text-sm text-gray-600 leading-relaxed">
                  <p className="font-semibold text-[#2a3c31]">
                    Melayani Pemesanan Secara Online
                  </p>
                  <p>{settings.storeDescription}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    <div className="p-4 rounded-2xl bg-[#f7faf8] border border-[#e6ebe6] space-y-1">
                      <p className="text-xs font-bold text-[#2a3c31] flex items-center gap-1.5">
                        <Package className="w-4 h-4 text-[#5f7a68]" /> Informasi Pengiriman
                      </p>
                      <p className="text-xs text-gray-600 leading-relaxed">{settings.shippingInfo}</p>
                    </div>
                    <div className="p-4 rounded-2xl bg-[#f7faf8] border border-[#e6ebe6] space-y-1">
                      <p className="text-xs font-bold text-[#2a3c31] flex items-center gap-1.5">
                        <ShieldCheck className="w-4 h-4 text-[#5f7a68]" /> Informasi Pembayaran
                      </p>
                      <p className="text-xs text-gray-600 leading-relaxed">{settings.paymentInfo}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-3 pt-3">
                    <a
                      href={`https://wa.me/${settings.whatsappNumber.replace(/\D/g, '')}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#25D366] hover:bg-[#1ebe5d] text-white font-semibold text-sm shadow-sm transition-all"
                    >
                      <MessageCircle className="w-4 h-4" /> HUBUNGI ADMIN
                    </a>
                    <button
                      onClick={handleShareStore}
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#f0f5f2] hover:bg-[#e3ede7] text-[#3f5948] font-semibold text-sm transition-all"
                    >
                      <Share2 className="w-4 h-4" /> BAGIKAN TOKO
                    </button>
                  </div>
                </div>
              )}

              {currentView === 'contact' && (
                <div className="space-y-5 text-sm text-gray-600">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-4 rounded-2xl bg-[#f7faf8] border border-[#e6ebe6] flex items-start gap-3">
                      <div className="w-10 h-10 rounded-xl bg-white border border-[#dce5df] flex items-center justify-center shrink-0">
                        <ShoppingBag className="w-5 h-5 text-[#5f7a68]" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-[#2a3c31]">Layanan Toko Online</p>
                        <p className="text-xs text-gray-500 mt-0.5">Melayani Pemesanan Secara Online</p>
                      </div>
                    </div>

                    <div className="p-4 rounded-2xl bg-[#f7faf8] border border-[#e6ebe6] flex items-start gap-3">
                      <div className="w-10 h-10 rounded-xl bg-white border border-[#dce5df] flex items-center justify-center shrink-0">
                        <Phone className="w-5 h-5 text-[#5f7a68]" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-[#2a3c31]">WhatsApp Resmi</p>
                        <p className="text-xs text-gray-700 font-semibold mt-0.5">+{settings.whatsappNumber}</p>
                      </div>
                    </div>

                    <div className="p-4 rounded-2xl bg-[#f7faf8] border border-[#e6ebe6] flex items-start gap-3 sm:col-span-2">
                      <div className="w-10 h-10 rounded-xl bg-white border border-[#dce5df] flex items-center justify-center shrink-0">
                        <Clock className="w-5 h-5 text-[#5f7a68]" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-[#2a3c31]">Jam Pelayanan Admin</p>
                        <p className="text-xs text-gray-600 mt-0.5">{settings.serviceHours || DEFAULT_SETTINGS.serviceHours}</p>
                      </div>
                    </div>

                    {settings.adminAddress && (
                      <div className="p-4 rounded-2xl bg-[#f7faf8] border border-[#e6ebe6] flex items-start gap-3 sm:col-span-2">
                        <div className="w-10 h-10 rounded-xl bg-white border border-[#dce5df] flex items-center justify-center shrink-0">
                          <MapPin className="w-5 h-5 text-[#5f7a68]" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-[#2a3c31]">Alamat Rumah Admin</p>
                          <p className="text-xs text-gray-600 mt-0.5">{settings.adminAddress}</p>
                        </div>
                      </div>
                    )}
                  </div>

                  <p className="text-xs text-gray-500 leading-relaxed">
                    Untuk kenyamanan bersama, seluruh pertanyaan, konsultasi produk, dan pemesanan dilayani secara online melalui WhatsApp resmi kami di atas.
                  </p>

                  <div className="flex flex-wrap gap-3 pt-1">
                    <a
                      href={`https://wa.me/${settings.whatsappNumber.replace(/\D/g, '')}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#25D366] hover:bg-[#1ebe5d] text-white font-semibold text-sm shadow-sm transition-all"
                    >
                      <MessageCircle className="w-5 h-5" /> HUBUNGI ADMIN
                    </a>
                    <button
                      onClick={handleShareStore}
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#5f7a68] hover:bg-[#4b6353] text-white font-semibold text-sm shadow-sm transition-all"
                    >
                      <Share2 className="w-4 h-4" /> BAGIKAN TOKO
                    </button>
                  </div>
                </div>
              )}

              {currentView === 'privacy' && (
                <p className="text-sm text-gray-600 leading-relaxed">
                  Kami menghargai privasi setiap pembeli. Data nama, nomor WhatsApp, dan alamat yang Anda kirimkan saat checkout hanya digunakan untuk memproses pesanan dan konfirmasi pengiriman melalui WhatsApp.
                </p>
              )}
              {currentView === 'terms' && (
                <p className="text-sm text-gray-600 leading-relaxed">
                  Pesanan yang dikirim melalui tombol Checkout akan berstatus menunggu konfirmasi ketersediaan stok dan ongkos kirim dari Admin melalui WhatsApp sebelum pembayaran dilakukan.
                </p>
              )}
            </div>
          </div>
        )}

        {/* ==================== DASHBOARD ADMIN / OWNER ==================== */}
        {currentView === 'admin' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-20">
            {!isAdminAuthenticated ? (
              <div className="max-w-sm mx-auto mt-12 bg-white rounded-3xl border border-[#e6ebe6] p-8 shadow-sm text-center">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-[#f0f5f2] text-[#5f7a68] flex items-center justify-center mb-4">
                  <Lock className="w-7 h-7" />
                </div>
                <h2 className="text-xl font-bold text-[#2a3c31]">Login Owner / Admin</h2>
                <p className="text-xs text-gray-500 mt-1 mb-6">
                  Masuk menggunakan Email & Password akun Owner yang terdaftar di Firebase Authentication.
                </p>
                <form onSubmit={handleAdminLogin} className="space-y-3.5 text-left">
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Email Admin</label>
                    <input
                      required
                      type="email"
                      placeholder="owner@sahabatkita.com"
                      value={adminEmail}
                      onChange={(e) => setAdminEmail(e.target.value)}
                      className="w-full px-4 py-2.5 text-sm rounded-xl border border-[#dce5df] focus:border-[#5f7a68] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Password</label>
                    <div className="relative">
                      <input
                        required
                        type={showAdminPassword ? 'text' : 'password'}
                        placeholder="••••••••"
                        value={adminPassword}
                        onChange={(e) => setAdminPassword(e.target.value)}
                        className="w-full pl-4 pr-11 py-2.5 text-sm rounded-xl border border-[#dce5df] focus:border-[#5f7a68] outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowAdminPassword(!showAdminPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#5f7a68] p-1"
                        aria-label={showAdminPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                      >
                        {showAdminPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={handleForgotPassword}
                      disabled={isResettingPassword}
                      className="text-xs font-semibold text-[#5f7a68] hover:underline disabled:text-gray-400"
                    >
                      {isResettingPassword ? 'Mengirim...' : 'Lupa password?'}
                    </button>
                  </div>
                  <button
                    type="submit"
                    disabled={isLoggingIn}
                    className="w-full py-3 rounded-xl bg-[#5f7a68] hover:bg-[#4b6353] disabled:bg-gray-300 text-white font-semibold text-sm shadow-sm mt-1"
                  >
                    {isLoggingIn ? 'Memverifikasi...' : 'Masuk Dashboard'}
                  </button>
                </form>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Admin Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-[#e6ebe6]">
                  <div>
                    <h2 className="text-xl font-bold text-[#2a3c31]">Dashboard Owner — {settings.storeName}</h2>
                    <p className="text-xs text-gray-500 mt-0.5">Kelola produk, kategori, pesanan, dan pengaturan toko dengan mudah dari HP</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setCurrentView('home')}
                      className="px-4 py-2 rounded-xl bg-[#f0f5f2] text-[#3f5948] text-xs font-semibold"
                    >
                      Lihat Toko
                    </button>
                    <button
                      onClick={handleAdminLogout}
                      className="px-4 py-2 rounded-xl bg-red-50 text-red-600 text-xs font-semibold flex items-center gap-1.5"
                    >
                      <LogOut className="w-3.5 h-3.5" /> Keluar
                    </button>
                  </div>
                </div>

                {/* Admin Tabs */}
                <div className="flex items-center gap-2 overflow-x-auto pb-2">
                  {[
                    { id: 'dashboard', label: 'Ringkasan', icon: LayoutDashboard },
                    { id: 'products', label: 'Kelola Produk', icon: Package },
                    { id: 'categories', label: 'Kategori', icon: Tag },
                    { id: 'orders', label: 'Pesanan', icon: ClipboardList },
                    { id: 'settings', label: 'Pengaturan Toko', icon: Settings }
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setAdminTab(tab.id)}
                      className={`px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2 whitespace-nowrap transition-all ${
                        adminTab === tab.id
                          ? 'bg-[#5f7a68] text-white shadow-sm'
                          : 'bg-white border border-[#dce5df] text-gray-600'
                      }`}
                    >
                      <tab.icon className="w-4 h-4" />
                      {tab.label}
                    </button>
                  ))}
                </div>

                {/* Tab: Ringkasan */}
                {adminTab === 'dashboard' && (
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-white p-5 rounded-2xl border border-[#e6ebe6]">
                      <p className="text-xs text-gray-500">Total Produk</p>
                      <p className="text-2xl font-bold text-[#2a3c31] mt-1">{products.length}</p>
                    </div>
                    <div className="bg-white p-5 rounded-2xl border border-[#e6ebe6]">
                      <p className="text-xs text-gray-500">Kategori Aktif</p>
                      <p className="text-2xl font-bold text-[#2a3c31] mt-1">{categories.length}</p>
                    </div>
                    <div className="bg-white p-5 rounded-2xl border border-[#e6ebe6]">
                      <p className="text-xs text-gray-500">Produk Habis</p>
                      <p className="text-2xl font-bold text-red-600 mt-1">{products.filter((p) => p.stock === 'Habis').length}</p>
                    </div>
                    <div className="bg-white p-5 rounded-2xl border border-[#e6ebe6]">
                      <p className="text-xs text-gray-500">Total Pesanan</p>
                      <p className="text-2xl font-bold text-[#c9a84c] mt-1">{orders.length}</p>
                    </div>
                  </div>
                )}

                {/* Tab: Kelola Produk */}
                {adminTab === 'products' && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-bold text-[#2a3c31]">Daftar Produk ({products.length})</h3>
                      <button
                        onClick={openAddProduct}
                        className="px-4 py-2.5 rounded-xl bg-[#5f7a68] text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm"
                      >
                        <PlusCircle className="w-4 h-4" /> TAMBAH PRODUK
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {products.map((product) => (
                        <div key={product.id} className="bg-white p-4 rounded-2xl border border-[#e6ebe6] flex gap-3.5">
                          <img
                            src={product.imageUrl}
                            alt={product.name}
                            className="w-20 h-20 rounded-xl object-cover bg-gray-100 shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <span className="text-[10px] font-semibold text-[#5f7a68] uppercase">
                              {getCategoryName(product.categoryId)}
                            </span>
                            <h4 className="text-sm font-bold text-gray-800 truncate">{product.name}</h4>
                            <p className="text-xs font-bold text-[#3f5948] mt-0.5">
                              {formatRupiah(product.discountPrice > 0 ? product.discountPrice : product.price)}
                            </p>
                            <div className="flex items-center gap-2 mt-2.5">
                              <button
                                onClick={() => openEditProduct(product)}
                                className="px-2.5 py-1 rounded-lg bg-[#f0f5f2] text-[#3f5948] text-[11px] font-semibold flex items-center gap-1"
                              >
                                <Edit3 className="w-3 h-3" /> Edit
                              </button>
                              <button
                                onClick={() => confirmDeleteProduct(product)}
                                className="px-2.5 py-1 rounded-lg bg-red-50 text-red-600 text-[11px] font-semibold flex items-center gap-1"
                              >
                                <Trash2 className="w-3 h-3" /> Hapus
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Tab: Kategori */}
                {adminTab === 'categories' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <form onSubmit={handleAddCategory} className="bg-white p-5 rounded-2xl border border-[#e6ebe6] space-y-3 h-fit">
                      <h3 className="text-base font-bold text-[#2a3c31]">Tambah Kategori Baru</h3>
                      <input
                        type="text"
                        placeholder="Nama kategori (misal: Herbal)"
                        value={newCategoryName}
                        onChange={(e) => setNewCategoryName(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#dce5df] outline-none focus:border-[#5f7a68]"
                      />
                      <input
                        type="text"
                        placeholder="Deskripsi singkat"
                        value={newCategoryDesc}
                        onChange={(e) => setNewCategoryDesc(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#dce5df] outline-none focus:border-[#5f7a68]"
                      />
                      <button
                        type="submit"
                        className="w-full py-2.5 rounded-xl bg-[#5f7a68] text-white text-sm font-semibold"
                      >
                        Simpan Kategori
                      </button>
                    </form>

                    <div className="space-y-3">
                      {categories.map((cat) => (
                        <div key={cat.id} className="bg-white p-4 rounded-2xl border border-[#e6ebe6] flex items-center justify-between">
                          <div>
                            <h4 className="text-sm font-bold text-gray-800">{cat.name}</h4>
                            <p className="text-xs text-gray-500">{cat.description}</p>
                          </div>
                          <button
                            onClick={() => confirmDeleteCategory(cat)}
                            className="p-2 rounded-lg text-red-500 hover:bg-red-50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Tab: Pesanan */}
                {adminTab === 'orders' && (
                  <div className="space-y-4">
                    <h3 className="text-lg font-bold text-[#2a3c31]">Riwayat Pesanan Masuk</h3>
                    {orders.length === 0 ? (
                      <div className="bg-white p-10 rounded-2xl border border-[#e6ebe6] text-center text-sm text-gray-500">
                        Belum ada pesanan yang tercatat.
                      </div>
                    ) : (
                      orders.map((order) => (
                        <div key={order.id} className="bg-white p-5 rounded-2xl border border-[#e6ebe6] space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <h4 className="text-sm font-bold text-gray-800">{order.customerName}</h4>
                              <p className="text-xs text-gray-500">{order.customerPhone} • {order.deliveryMethod}</p>
                            </div>
                            <select
                              value={order.status}
                              onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                              className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-[#f0f5f2] text-[#3f5948] border border-[#dce5df]"
                            >
                              <option>Pesanan Baru</option>
                              <option>Menunggu Konfirmasi</option>
                              <option>Diproses</option>
                              <option>Selesai</option>
                              <option>Dibatalkan</option>
                            </select>
                          </div>
                          <div className="text-xs text-gray-600 bg-[#fafbf9] p-3 rounded-xl space-y-1">
                            {(order.items || []).map((it, idx) => (
                              <div key={idx} className="flex justify-between">
                                <span>{it.name} ({it.variation}) x{it.qty}</span>
                                <span className="font-semibold">{formatRupiah(it.price * it.qty)}</span>
                              </div>
                            ))}
                            <div className="pt-2 border-t border-gray-200 flex justify-between font-bold text-[#2a3c31]">
                              <span>Subtotal</span>
                              <span>{formatRupiah(order.subtotal)}</span>
                            </div>
                          </div>
                          <a
                            href={`https://wa.me/${(order.customerPhone || '').replace(/\D/g, '')}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#25D366] hover:underline"
                          >
                            <MessageCircle className="w-4 h-4" /> Hubungi Pembeli via WhatsApp
                          </a>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {/* Tab: Pengaturan Toko */}
                {adminTab === 'settings' && (
                  <form onSubmit={handleSaveSettings} className="bg-white p-6 rounded-2xl border border-[#e6ebe6] space-y-4 max-w-2xl">
                    <h3 className="text-lg font-bold text-[#2a3c31]">Pengaturan Informasi Toko</h3>

                    {/* FITUR GANTI LOGO TOKO */}
                    <div className="space-y-2.5 bg-[#f7faf8] p-4 rounded-2xl border border-dashed border-[#b8c9be]">
                      <label className="block text-xs font-bold text-[#2a3c31]">
                        Logo / Foto Profil Toko
                      </label>
                      <input
                        id="store-logo-input"
                        type="file"
                        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                        onChange={handleLogoFileSelect}
                        className="hidden"
                      />
                      <div className="flex items-center gap-4">
                        <div className="w-16 h-16 rounded-2xl overflow-hidden bg-white border border-[#dce5df] flex items-center justify-center shrink-0 shadow-sm">
                          {settingsForm.logoUrl ? (
                            <img src={settingsForm.logoUrl} alt="Preview Logo" className="w-full h-full object-cover" />
                          ) : (
                            <ShoppingBag className="w-7 h-7 text-[#5f7a68]" />
                          )}
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <label
                            htmlFor="store-logo-input"
                            className="px-4 py-2 rounded-xl bg-[#5f7a68] hover:bg-[#4b6353] text-white text-xs font-semibold cursor-pointer transition-colors"
                          >
                            {isUploadingLogo ? 'Mengunggah...' : 'UPLOAD LOGO TOKO'}
                          </label>
                          {settingsForm.logoUrl && (
                            <button
                              type="button"
                              onClick={() => setSettingsForm({ ...settingsForm, logoUrl: '' })}
                              className="px-3.5 py-2 rounded-xl bg-red-50 text-red-600 border border-red-200 text-xs font-semibold hover:bg-red-100"
                            >
                              Hapus Logo
                            </button>
                          )}
                        </div>
                      </div>
                      <p className="text-[11px] text-gray-500">
                        Pilih foto dari galeri HP (JPG/PNG/WEBP). Logo akan tampil di Header, Beranda, dan Footer setelah menekan <strong>Simpan Pengaturan</strong>.
                      </p>
                    </div>

                    {/* FITUR GANTI GAMBAR BANNER UTAMA */}
                    <div className="space-y-2.5 bg-[#f7faf8] p-4 rounded-2xl border border-dashed border-[#b8c9be]">
                      <label className="block text-xs font-bold text-[#2a3c31]">
                        Gambar Banner Utama (Beranda)
                      </label>
                      <input
                        id="store-banner-input"
                        type="file"
                        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                        onChange={handleBannerFileSelect}
                        className="hidden"
                      />
                      <div className="space-y-3">
                        <div className="w-full aspect-video rounded-2xl overflow-hidden bg-white border border-[#dce5df] flex items-center justify-center shadow-sm">
                          <img
                            src={settingsForm.bannerImageUrl || 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=800&q=80'}
                            alt="Preview Banner"
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <label
                            htmlFor="store-banner-input"
                            className="px-4 py-2 rounded-xl bg-[#5f7a68] hover:bg-[#4b6353] text-white text-xs font-semibold cursor-pointer transition-colors"
                          >
                            {isUploadingBanner ? 'Mengunggah...' : 'UPLOAD GAMBAR BANNER'}
                          </label>
                          <button
                            type="button"
                            onClick={() => setSettingsForm({ ...settingsForm, bannerImageUrl: DEFAULT_SETTINGS.bannerImageUrl })}
                            className="px-3.5 py-2 rounded-xl bg-white text-gray-600 border border-[#dce5df] text-xs font-semibold hover:bg-gray-50"
                          >
                            Reset Default
                          </button>
                        </div>
                        <p className="text-[11px] text-gray-500">
                          Pilih foto dari galeri HP untuk mengganti gambar utama di halaman depan toko. Klik <strong>Simpan Pengaturan</strong> untuk menerapkan perubahan.
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1">Nama Toko</label>
                        <input
                          type="text"
                          value={settingsForm.storeName}
                          onChange={(e) => setSettingsForm({ ...settingsForm, storeName: e.target.value })}
                          className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#dce5df] outline-none focus:border-[#5f7a68]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1">Nomor WhatsApp Resmi (628...)</label>
                        <input
                          type="text"
                          value={settingsForm.whatsappNumber}
                          onChange={(e) => setSettingsForm({ ...settingsForm, whatsappNumber: e.target.value })}
                          className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#dce5df] outline-none focus:border-[#5f7a68]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-gray-600 mb-1">Jam Pelayanan Admin</label>
                      <input
                        type="text"
                        placeholder="Contoh: Setiap Hari, 08.00 - 21.00 WIB"
                        value={settingsForm.serviceHours || ''}
                        onChange={(e) => setSettingsForm({ ...settingsForm, serviceHours: e.target.value })}
                        className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#dce5df] outline-none focus:border-[#5f7a68]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-gray-600 mb-1">Alamat Rumah Admin (Opsional)</label>
                      <textarea
                        rows={2}
                        placeholder="Isi jika ingin menampilkan alamat rumah admin di halaman Kontak & Footer..."
                        value={settingsForm.adminAddress || ''}
                        onChange={(e) => setSettingsForm({ ...settingsForm, adminAddress: e.target.value })}
                        className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#dce5df] outline-none focus:border-[#5f7a68]"
                      />
                      <p className="text-[11px] text-gray-400 mt-1">
                        Jika dikosongkan, alamat tidak akan ditampilkan ke pembeli.
                      </p>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-gray-600 mb-1">Judul Banner Utama</label>
                      <input
                        type="text"
                        value={settingsForm.bannerTitle}
                        onChange={(e) => setSettingsForm({ ...settingsForm, bannerTitle: e.target.value })}
                        className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#dce5df] outline-none focus:border-[#5f7a68]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 mb-1">Teks Banner Utama</label>
                      <textarea
                        rows={2}
                        value={settingsForm.bannerSubtitle}
                        onChange={(e) => setSettingsForm({ ...settingsForm, bannerSubtitle: e.target.value })}
                        className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#dce5df] outline-none focus:border-[#5f7a68]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 mb-1">Teks Promo Atas</label>
                      <input
                        type="text"
                        value={settingsForm.promoText}
                        onChange={(e) => setSettingsForm({ ...settingsForm, promoText: e.target.value })}
                        className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#dce5df] outline-none focus:border-[#5f7a68]"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={isUploadingLogo || isUploadingBanner}
                      className="px-6 py-3 rounded-xl bg-[#5f7a68] hover:bg-[#4b6353] disabled:bg-gray-300 text-white text-sm font-semibold shadow-sm"
                    >
                      {isUploadingLogo || isUploadingBanner ? 'Tunggu Gambar Selesai Diunggah...' : 'Simpan Pengaturan'}
                    </button>
                  </form>
                )}
              </div>
            )}
          </div>
        )}
      </main>

      {/* --- FOOTER --- */}
      <footer className="bg-[#2a3c31] text-white/90 py-12 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              {settings.logoUrl ? (
                <img
                  src={settings.logoUrl}
                  alt={settings.storeName}
                  className="w-9 h-9 rounded-xl object-cover bg-white border border-white/20"
                />
              ) : (
                <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center">
                  <ShoppingBag className="w-5 h-5 text-[#f0dca0]" />
                </div>
              )}
              <div>
                <h3 className="text-lg font-bold tracking-tight text-white leading-tight">{settings.storeName}</h3>
                <p className="text-[11px] text-[#f0dca0] font-medium">Layanan Toko Online</p>
              </div>
            </div>
            <p className="text-xs text-white/75 leading-relaxed">
              Melayani Pemesanan Secara Online.
            </p>
            <div className="text-xs text-white/70 space-y-1.5 pt-1">
              <p className="flex items-center gap-2">
                <Clock className="w-3.5 h-3.5 text-[#f0dca0] shrink-0" />
                <span>{settings.serviceHours || DEFAULT_SETTINGS.serviceHours}</span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-[#f0dca0] shrink-0" />
                <span>+{settings.whatsappNumber}</span>
              </p>
              {settings.adminAddress && (
                <p className="flex items-start gap-2">
                  <MapPin className="w-3.5 h-3.5 text-[#f0dca0] shrink-0 mt-0.5" />
                  <span>{settings.adminAddress}</span>
                </p>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2 pt-2">
              <a
                href={`https://wa.me/${settings.whatsappNumber.replace(/\D/g, '')}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#25D366] hover:bg-[#1ebe5d] text-white text-xs font-semibold transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5" /> HUBUNGI ADMIN
              </a>
              <button
                onClick={handleShareStore}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition-colors"
              >
                <Share2 className="w-3.5 h-3.5" /> BAGIKAN TOKO
              </button>
            </div>
          </div>
          <div>
            <h4 className="text-sm font-bold text-white mb-3">Kategori Produk</h4>
            <ul className="space-y-2 text-xs text-white/70">
              {categories.map((cat) => (
                <li key={cat.id}>
                  <button onClick={() => openCategory(cat.id)} className="hover:text-white">
                    {cat.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-bold text-white mb-3">Informasi Toko</h4>
            <ul className="space-y-2 text-xs text-white/70">
              <li><button onClick={() => setCurrentView('about')} className="hover:text-white">Tentang Toko</button></li>
              <li><button onClick={() => setCurrentView('contact')} className="hover:text-white">Hubungi Admin</button></li>
              <li><button onClick={() => setCurrentView('privacy')} className="hover:text-white">Kebijakan Privasi</button></li>
              <li><button onClick={() => setCurrentView('terms')} className="hover:text-white">Syarat & Ketentuan</button></li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 mt-8 border-t border-white/10 text-center text-[11px] text-white/50">
          &copy; {new Date().getFullYear()} {settings.storeName} — Layanan Toko Online. Hak Cipta Dilindungi.
        </div>
      </footer>

      {/* --- MODAL DETAIL PRODUK --- */}
      {activeProduct && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full sm:max-w-2xl rounded-t-3xl sm:rounded-3xl max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="sticky top-0 bg-white/95 backdrop-blur px-5 py-4 border-b border-gray-100 flex items-center justify-between z-10">
              <span className="text-xs font-bold text-[#5f7a68]">{getCategoryName(activeProduct.categoryId)}</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => shareProductWA(activeProduct)}
                  className="p-2 rounded-full hover:bg-gray-100 text-gray-600"
                  title="Bagikan ke WhatsApp"
                >
                  <Share2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setActiveProduct(null)}
                  className="p-2 rounded-full hover:bg-gray-100 text-gray-600"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="aspect-square rounded-2xl overflow-hidden bg-[#f4f7f4]">
                <img
                  src={activeProduct.imageUrl}
                  alt={activeProduct.name}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="flex flex-col space-y-4">
                <div>
                  <h2 className="text-xl font-bold text-[#2a3c31]">{activeProduct.name}</h2>
                  <div className="flex items-baseline gap-2 mt-2">
                    <span className="text-2xl font-bold text-[#3f5948]">
                      {formatRupiah(activeProduct.discountPrice > 0 ? activeProduct.discountPrice : activeProduct.price)}
                    </span>
                    {activeProduct.discountPrice > 0 && (
                      <span className="text-sm text-gray-400 line-through">
                        {formatRupiah(activeProduct.price)}
                      </span>
                    )}
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                  {activeProduct.description}
                </p>

                {activeProduct.variations && activeProduct.variations.length > 0 && (
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-2">Pilih Variasi:</label>
                    <div className="flex flex-wrap gap-2">
                      {activeProduct.variations.map((v) => (
                        <button
                          key={v}
                          onClick={() => setSelectedVariation(v)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                            selectedVariation === v
                              ? 'bg-[#5f7a68] text-white border-[#5f7a68]'
                              : 'bg-white text-gray-700 border-[#dce5df]'
                          }`}
                        >
                          {v}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-3 pt-2">
                  <div className="flex items-center border border-[#dce5df] rounded-xl">
                    <button
                      onClick={() => setProductQty(Math.max(1, productQty - 1))}
                      className="p-2.5 text-gray-600"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="w-8 text-center text-sm font-bold">{productQty}</span>
                    <button
                      onClick={() => setProductQty(productQty + 1)}
                      className="p-2.5 text-gray-600"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                  <button
                    disabled={activeProduct.stock === 'Habis'}
                    onClick={() => {
                      addToCart(activeProduct, productQty, selectedVariation);
                      setActiveProduct(null);
                      setIsCartOpen(true);
                    }}
                    className="flex-1 py-3 rounded-xl bg-[#5f7a68] hover:bg-[#4b6353] text-white text-sm font-bold shadow-md disabled:bg-gray-200 disabled:text-gray-400"
                  >
                    {activeProduct.stock === 'Habis' ? 'Stok Habis' : 'PESAN SEKARANG'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- DRAWER KERANJANG BELANJA --- */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex justify-end">
          <div className="bg-white w-full max-w-md h-full flex flex-col shadow-2xl">
            <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
              <h3 className="text-base font-bold text-[#2a3c31] flex items-center gap-2">
                <ShoppingCart className="w-5 h-5 text-[#5f7a68]" />
                Keranjang Belanja ({cartCount})
              </h3>
              <button onClick={() => setIsCartOpen(false)} className="p-2 rounded-full hover:bg-gray-100">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {cart.length === 0 ? (
                <div className="text-center py-16">
                  <ShoppingBag className="w-12 h-12 text-gray-200 mx-auto mb-3" />
                  <p className="text-sm font-medium text-gray-500">Keranjang belanja masih kosong</p>
                  <button
                    onClick={() => {
                      setIsCartOpen(false);
                      openCategory('all');
                    }}
                    className="mt-4 px-5 py-2.5 rounded-full bg-[#5f7a68] text-white text-xs font-semibold"
                  >
                    Mulai Belanja
                  </button>
                </div>
              ) : (
                cart.map((item, idx) => (
                  <div key={`${item.id}-${item.variation}`} className="flex gap-3 bg-[#fafbf9] p-3 rounded-2xl border border-[#e6ebe6]">
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="w-16 h-16 rounded-xl object-cover shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <h4 className="text-xs font-bold text-gray-800 truncate">{item.name}</h4>
                      <p className="text-[11px] text-gray-500">{item.variation}</p>
                      <p className="text-xs font-bold text-[#3f5948] mt-1">{formatRupiah(item.price)}</p>
                      <div className="flex items-center justify-between mt-2">
                        <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-lg px-1">
                          <button onClick={() => updateCartQty(idx, -1)} className="p-1"><Minus className="w-3 h-3" /></button>
                          <span className="text-xs font-bold">{item.qty}</span>
                          <button onClick={() => updateCartQty(idx, 1)} className="p-1"><Plus className="w-3 h-3" /></button>
                        </div>
                        <button onClick={() => removeFromCart(idx)} className="text-red-500 p-1">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {cart.length > 0 && (
              <div className="p-5 border-t border-gray-100 bg-white space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Subtotal</span>
                  <span className="font-bold text-[#2a3c31]">{formatRupiah(cartSubtotal)}</span>
                </div>
                <button
                  onClick={() => {
                    setIsCartOpen(false);
                    setIsCheckoutOpen(true);
                  }}
                  className="w-full py-3.5 rounded-xl bg-[#25D366] hover:bg-[#1ebe5d] text-white font-bold text-sm shadow-md flex items-center justify-center gap-2"
                >
                  <MessageCircle className="w-5 h-5" />
                  CHECKOUT WHATSAPP
                </button>
                <button
                  onClick={() => setIsCartOpen(false)}
                  className="w-full py-2.5 text-xs font-semibold text-gray-500 hover:text-gray-800"
                >
                  LANJUTKAN BELANJA
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* --- MODAL CHECKOUT WHATSAPP --- */}
      {isCheckoutOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-3xl max-h-[90vh] overflow-y-auto shadow-2xl p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#2a3c31]">Formulir Pemesanan</h3>
              <button onClick={() => setIsCheckoutOpen(false)} className="p-1.5 rounded-full hover:bg-gray-100">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCheckoutSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Nama Pembeli *</label>
                <input
                  required
                  type="text"
                  placeholder="Contoh: Budi Santoso"
                  value={checkoutForm.name}
                  onChange={(e) => setCheckoutForm({ ...checkoutForm, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#dce5df] outline-none focus:border-[#5f7a68]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Nomor WhatsApp *</label>
                <input
                  required
                  type="tel"
                  placeholder="Contoh: 081234567890"
                  value={checkoutForm.phone}
                  onChange={(e) => setCheckoutForm({ ...checkoutForm, phone: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#dce5df] outline-none focus:border-[#5f7a68]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Metode Pengiriman</label>
                <select
                  value={checkoutForm.deliveryMethod}
                  onChange={(e) => setCheckoutForm({ ...checkoutForm, deliveryMethod: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#dce5df] outline-none focus:border-[#5f7a68] bg-white"
                >
                  <option>Pengiriman Ekspedisi</option>
                  <option>Kirim File Digital (WA/Email)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Alamat Pengiriman Pembeli</label>
                <textarea
                  rows={2}
                  placeholder="Tuliskan alamat lengkap tujuan pengiriman..."
                  value={checkoutForm.address}
                  onChange={(e) => setCheckoutForm({ ...checkoutForm, address: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#dce5df] outline-none focus:border-[#5f7a68]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Catatan Pesanan (Opsional)</label>
                <input
                  type="text"
                  placeholder="Misal: Tolong bungkus rapi"
                  value={checkoutForm.note}
                  onChange={(e) => setCheckoutForm({ ...checkoutForm, note: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#dce5df] outline-none focus:border-[#5f7a68]"
                />
              </div>

              <div className="bg-[#f4f7f5] p-3.5 rounded-xl flex justify-between text-sm font-bold text-[#2a3c31]">
                <span>Total Sementara</span>
                <span>{formatRupiah(cartSubtotal)}</span>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 rounded-xl bg-[#25D366] hover:bg-[#1ebe5d] text-white font-bold text-sm shadow-md flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-5 h-5" />
                KIRIM PESANAN KE WHATSAPP
              </button>
              <p className="text-[11px] text-center text-gray-400">
                Pesanan menunggu konfirmasi Admin melalui WhatsApp sebelum pembayaran.
              </p>
            </form>
          </div>
        </div>
      )}

      {/* --- MODAL TAMBAH / EDIT PRODUK (ADMIN) --- */}
      {isProductFormOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-3xl max-h-[90vh] overflow-y-auto p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#2a3c31]">
                {editingProduct ? 'Edit Produk' : 'Tambah Produk Baru'}
              </h3>
              <button onClick={() => setIsProductFormOpen(false)} className="p-1.5 rounded-full hover:bg-gray-100">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-3.5">
              <input
                required
                type="text"
                placeholder="Nama Produk"
                value={productForm.name}
                onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#dce5df] outline-none"
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={productForm.categoryId}
                  onChange={(e) => setProductForm({ ...productForm, categoryId: e.target.value })}
                  className="px-3.5 py-2.5 text-sm rounded-xl border border-[#dce5df] bg-white"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
                <select
                  value={productForm.stock}
                  onChange={(e) => setProductForm({ ...productForm, stock: e.target.value })}
                  className="px-3.5 py-2.5 text-sm rounded-xl border border-[#dce5df] bg-white"
                >
                  <option value="Tersedia">Tersedia</option>
                  <option value="Habis">Habis</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input
                  required
                  type="number"
                  placeholder="Harga Normal (Rp)"
                  value={productForm.price}
                  onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                  className="px-3.5 py-2.5 text-sm rounded-xl border border-[#dce5df]"
                />
                <input
                  type="number"
                  placeholder="Harga Diskon (Opsional)"
                  value={productForm.discountPrice}
                  onChange={(e) => setProductForm({ ...productForm, discountPrice: e.target.value })}
                  className="px-3.5 py-2.5 text-sm rounded-xl border border-[#dce5df]"
                />
              </div>

              {/* FITUR UPLOAD FOTO PRODUK LANGSUNG DARI HP */}
              <div className="space-y-2.5 bg-[#f7faf8] p-3.5 rounded-2xl border border-dashed border-[#b8c9be]">
                <label className="block text-xs font-bold text-[#2a3c31]">
                  Foto Produk (JPG, JPEG, PNG, WEBP)
                </label>

                <input
                  id="product-photo-input"
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                  onChange={handleImageFileSelect}
                  className="hidden"
                />

                {productForm.imageUrl ? (
                  <div className="space-y-2.5">
                    <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-white border border-[#dce5df]">
                      <img
                        src={productForm.imageUrl}
                        alt="Preview Produk"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex gap-2">
                      <label
                        htmlFor="product-photo-input"
                        className="flex-1 py-2 rounded-xl bg-white border border-[#5f7a68] text-[#3f5948] text-xs font-semibold text-center cursor-pointer hover:bg-[#f0f5f2]"
                      >
                        {isUploadingImage ? 'Mengunggah...' : 'GANTI FOTO'}
                      </label>
                      <button
                        type="button"
                        onClick={() => setProductForm({ ...productForm, imageUrl: '' })}
                        className="flex-1 py-2 rounded-xl bg-red-50 text-red-600 border border-red-200 text-xs font-semibold hover:bg-red-100"
                      >
                        HAPUS FOTO
                      </button>
                    </div>
                  </div>
                ) : (
                  <label
                    htmlFor="product-photo-input"
                    className="w-full py-5 px-4 rounded-xl bg-white border border-[#dce5df] hover:border-[#5f7a68] flex flex-col items-center justify-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <ImageIcon className="w-7 h-7 text-[#5f7a68]" />
                    <span className="text-xs font-bold text-[#3f5948]">
                      {isUploadingImage ? 'Sedang Mengunggah & Mengompres...' : 'PILIH FOTO PRODUK'}
                    </span>
                    <span className="text-[11px] text-gray-500 text-center">
                      Pilih dari galeri HP atau file manager
                    </span>
                  </label>
                )}
              </div>

              <input
                type="text"
                placeholder="Variasi (pisahkan koma, misal: Merah, Biru)"
                value={productForm.variationsText}
                onChange={(e) => setProductForm({ ...productForm, variationsText: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#dce5df]"
              />
              <textarea
                rows={3}
                placeholder="Deskripsi lengkap produk"
                value={productForm.description}
                onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#dce5df]"
              />
              <div className="flex flex-wrap gap-4 text-xs font-medium text-gray-700">
                <label className="flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={productForm.isNew}
                    onChange={(e) => setProductForm({ ...productForm, isNew: e.target.checked })}
                  /> Produk Baru
                </label>
                <label className="flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={productForm.isFeatured}
                    onChange={(e) => setProductForm({ ...productForm, isFeatured: e.target.checked })}
                  /> Produk Unggulan
                </label>
                <label className="flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={productForm.isBestSeller}
                    onChange={(e) => setProductForm({ ...productForm, isBestSeller: e.target.checked })}
                  /> Terlaris
                </label>
              </div>
              <button
                type="submit"
                disabled={isUploadingImage}
                className="w-full py-3 rounded-xl bg-[#5f7a68] hover:bg-[#4b6353] disabled:bg-gray-300 text-white font-bold text-sm"
              >
                {isUploadingImage
                  ? 'Tunggu Foto Selesai Diunggah...'
                  : editingProduct
                  ? 'Simpan Perubahan'
                  : 'Terbitkan Produk'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* --- DIALOG KONFIRMASI KUSTOM --- */}
      {confirmDialog && (
        <div className="fixed inset-0 z-[60] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-xs rounded-2xl p-5 text-center space-y-4 shadow-xl">
            <AlertCircle className="w-10 h-10 text-red-500 mx-auto" />
            <div>
              <h4 className="font-bold text-gray-800">{confirmDialog.title}</h4>
              <p className="text-xs text-gray-500 mt-1">{confirmDialog.message}</p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setConfirmDialog(null)}
                className="flex-1 py-2 rounded-xl bg-gray-100 text-gray-700 text-xs font-semibold"
              >
                Batal
              </button>
              <button
                onClick={confirmDialog.onConfirm}
                className="flex-1 py-2 rounded-xl bg-red-600 text-white text-xs font-semibold"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- TOMBOL WHATSAPP MENGAMBANG --- */}
      {currentView !== 'admin' && (
        <a
          href={`https://wa.me/${settings.whatsappNumber.replace(/\D/g, '')}`}
          target="_blank"
          rel="noreferrer"
          className="fixed bottom-5 right-5 z-40 w-14 h-14 rounded-full bg-[#25D366] hover:bg-[#1ebe5d] text-white shadow-lg flex items-center justify-center transition-transform hover:scale-105"
          title="Hubungi Admin via WhatsApp"
        >
          <MessageCircle className="w-7 h-7" />
        </a>
      )}

      {/* --- TOMBOL KEMBALI KE ATAS --- */}
      {showScrollTop && (
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="fixed bottom-22 right-6 z-40 w-10 h-10 rounded-full bg-white border border-[#dce5df] text-[#5f7a68] shadow-md flex items-center justify-center hover:bg-[#f0f5f2]"
          aria-label="Kembali ke atas"
        >
          <ArrowUp className="w-5 h-5" />
        </button>
      )}

      {/* --- NOTIFIKASI TOAST --- */}
      {toast && (
        <div
          className={`fixed top-20 left-1/2 -translate-x-1/2 z-[70] px-5 py-2.5 rounded-full shadow-lg text-xs font-semibold text-white flex items-center gap-2 transition-all ${
            toast.type === 'error' ? 'bg-red-600' : toast.type === 'info' ? 'bg-gray-700' : 'bg-[#3f5948]'
          }`}
        >
          <CheckCircle2 className="w-4 h-4" />
          {toast.message}
        </div>
      )}
    </div>
  );
}
