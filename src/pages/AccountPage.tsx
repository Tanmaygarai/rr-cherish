import { useState } from 'react';
import { LogOut, MapPin, Package, Plus, Trash2, User } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR, safeDate } from '../lib/storage';

export function AccountPage() {
  const {
    state,
    currentUser,
    registerCustomer,
    loginCustomer,
    logoutCustomer,
    updateCustomerProfile,
    saveCustomerAddress,
    deleteCustomerAddress,
    navigate,
  } = useStore();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [authError, setAuthError] = useState('');
  const [authForm, setAuthForm] = useState({
    name: '',
    email: '',
    mobile: '',
    whatsapp: '',
    password: '',
  });
  const [tab, setTab] = useState<'orders' | 'addresses' | 'profile'>('orders');
  const [profileForm, setProfileForm] = useState({
    name: currentUser?.name || '',
    mobile: currentUser?.mobile || '',
    whatsapp: currentUser?.whatsapp || '',
  });
  const [showAddrForm, setShowAddrForm] = useState(false);
  const [addrForm, setAddrForm] = useState({
    label: 'Home',
    fullName: '',
    mobile: '',
    whatsapp: '',
    address: '',
    district: 'Thoothukudi',
    state: 'Tamil Nadu',
    pinCode: '',
  });

  if (!currentUser) {
    const handleAuth = (e: React.FormEvent) => {
      e.preventDefault();
      setAuthError('');
      const res =
        mode === 'login'
          ? loginCustomer(authForm.email, authForm.password)
          : registerCustomer(authForm);
      if (!res.ok) {
        setAuthError(res.error || 'Unable to sign in.');
      }
    };

    return (
      <div className="bg-[#fff9f0] min-h-[75vh] py-14 sm:py-20 px-5 animate-fade-in">
        <div className="max-w-md mx-auto bg-white border border-[#eadcc8] rounded-[28px] p-7 sm:p-9">
          <div className="text-center mb-7">
            <img
              src={state.settings.logoUrl}
              alt="RR CHERISH"
              referrerPolicy="no-referrer"
              className="w-14 h-14 rounded-full object-cover border border-[#eadcc8] mx-auto mb-3"
            />
            <h1 className="font-serif text-3xl font-semibold text-[#4a2c20]">
              {mode === 'login' ? 'Welcome Back' : 'Create Account'}
            </h1>
            <p className="text-xs text-[#6f5245] mt-1">
              Track orders, save addresses, and reorder effortlessly.
            </p>
          </div>

          <div className="flex rounded-full bg-[#f5ece0] p-1 mb-6">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setAuthError('');
              }}
              className={`flex-1 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                mode === 'login' ? 'bg-white text-[#4a2c20] shadow-sm' : 'text-[#6f5245]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setAuthError('');
              }}
              className={`flex-1 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                mode === 'register' ? 'bg-white text-[#4a2c20] shadow-sm' : 'text-[#6f5245]'
              }`}
            >
              Register
            </button>
          </div>

          <form onSubmit={handleAuth} className="space-y-4">
            {mode === 'register' && (
              <>
                <input
                  type="text"
                  required
                  placeholder="Full Name"
                  value={authForm.name}
                  onChange={(e) => setAuthForm((f) => ({ ...f, name: e.target.value }))}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#eadcc8] bg-[#fff9f0] text-sm focus:outline-none focus:border-[#c69a45]"
                />
                <input
                  type="tel"
                  required
                  placeholder="Mobile Number"
                  value={authForm.mobile}
                  onChange={(e) => setAuthForm((f) => ({ ...f, mobile: e.target.value }))}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#eadcc8] bg-[#fff9f0] text-sm focus:outline-none focus:border-[#c69a45]"
                />
              </>
            )}

            <input
              type="email"
              required
              placeholder="Email Address"
              value={authForm.email}
              onChange={(e) => setAuthForm((f) => ({ ...f, email: e.target.value }))}
              className="w-full px-4 py-2.5 rounded-xl border border-[#eadcc8] bg-[#fff9f0] text-sm focus:outline-none focus:border-[#c69a45]"
            />
            <input
              type="password"
              required
              minLength={6}
              placeholder="Password (min. 6 characters)"
              value={authForm.password}
              onChange={(e) => setAuthForm((f) => ({ ...f, password: e.target.value }))}
              className="w-full px-4 py-2.5 rounded-xl border border-[#eadcc8] bg-[#fff9f0] text-sm focus:outline-none focus:border-[#c69a45]"
            />

            {authError && <p className="text-xs text-red-700">{authError}</p>}

            <button
              type="submit"
              className="w-full py-3 rounded-full bg-[#4a2c20] text-[#fff9f0] text-sm font-semibold hover:bg-[#331c13] cursor-pointer"
            >
              {mode === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </form>

          <p className="mt-5 text-[11px] text-center text-[#6f5245] leading-relaxed">
            Currently saved in local browser storage until Firebase Authentication is connected.
          </p>

          <div className="mt-6 pt-5 border-t border-[#eadcc8] text-center">
            <button
              type="button"
              onClick={() => navigate('admin')}
              className="text-xs text-[#6f5245] hover:text-[#4a2c20] underline underline-offset-4 cursor-pointer"
            >
              Store Owner? Open Admin Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  const myOrders = state.orders.filter(
    (o) =>
      o.customerId === currentUser.id ||
      o.mobile.replace(/\D/g, '') === currentUser.mobile.replace(/\D/g, '')
  );

  const handleSaveAddress = (e: React.FormEvent) => {
    e.preventDefault();
    saveCustomerAddress({
      ...addrForm,
      fullName: addrForm.fullName || currentUser.name,
      mobile: addrForm.mobile || currentUser.mobile,
      whatsapp: addrForm.whatsapp || currentUser.whatsapp,
    });
    setShowAddrForm(false);
    setAddrForm({
      label: 'Home',
      fullName: '',
      mobile: '',
      whatsapp: '',
      address: '',
      district: 'Thoothukudi',
      state: 'Tamil Nadu',
      pinCode: '',
    });
  };

  return (
    <div className="bg-[#fff9f0] min-h-[75vh] animate-fade-in">
      <section className="bg-[#f5ece0] border-b border-[#eadcc8] py-10 sm:py-14">
        <div className="max-w-[1160px] mx-auto px-5 sm:px-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[11px] tracking-[0.14em] uppercase text-[#6f5245] mb-1">
              Customer Account
            </p>
            <h1 className="font-serif text-4xl font-semibold text-[#4a2c20]">
              Hello, {currentUser.name}
            </h1>
            <p className="text-xs text-[#6f5245] mt-1">{currentUser.email}</p>
          </div>
          <button
            type="button"
            onClick={logoutCustomer}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#4a2c20]/30 text-xs font-medium text-[#4a2c20] hover:bg-white cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </section>

      <section className="max-w-[1160px] mx-auto px-5 sm:px-8 py-10">
        <div className="flex gap-2 pb-6 border-b border-[#eadcc8] mb-8 overflow-x-auto">
          {[
            { id: 'orders', label: 'Order History', icon: Package },
            { id: 'addresses', label: 'Saved Addresses', icon: MapPin },
            { id: 'profile', label: 'Profile Settings', icon: User },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setTab(item.id as 'orders' | 'addresses' | 'profile');
                  if (item.id === 'profile') {
                    setProfileForm({
                      name: currentUser.name,
                      mobile: currentUser.mobile,
                      whatsapp: currentUser.whatsapp,
                    });
                  }
                }}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap cursor-pointer ${
                  tab === item.id
                    ? 'bg-[#4a2c20] text-[#fff9f0]'
                    : 'bg-[#f5ece0] text-[#4a2c20] hover:bg-[#eadcc8]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {tab === 'orders' && (
          <div className="space-y-4">
            {myOrders.length === 0 ? (
              <div className="bg-white border border-[#eadcc8] rounded-2xl p-10 text-center">
                <p className="font-serif text-2xl text-[#4a2c20] mb-2">No orders yet</p>
                <p className="text-sm text-[#6f5245] mb-5">
                  Your RR CHERISH orders will appear here after checkout.
                </p>
                <button
                  type="button"
                  onClick={() => navigate('shop')}
                  className="px-6 py-2.5 rounded-full bg-[#c69a45] text-white text-sm font-semibold cursor-pointer"
                >
                  Start Shopping
                </button>
              </div>
            ) : (
              myOrders.map((order) => (
                <div
                  key={order.orderId}
                  className="bg-white border border-[#eadcc8] rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <div className="font-mono text-sm font-semibold text-[#4a2c20]">
                      {order.orderId}
                    </div>
                    <div className="text-xs text-[#6f5245] mt-1">
                      {safeDate(order.createdAt)} · {order.items.length} item(s) ·{' '}
                      <span className="text-[#c69a45] font-medium">{order.orderStatus}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="font-medium text-sm text-[#4a2c20] tabular-nums">
                      {order.totalAmount !== null ? formatINR(order.totalAmount) : 'To confirm'}
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate('track', order.orderId)}
                      className="px-4 py-2 rounded-full border border-[#4a2c20]/25 text-xs font-medium text-[#4a2c20] hover:bg-[#f5ece0] cursor-pointer"
                    >
                      Track
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'addresses' && (
          <div className="space-y-5">
            <button
              type="button"
              onClick={() => setShowAddrForm((v) => !v)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#4a2c20] text-[#fff9f0] text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Address</span>
            </button>

            {showAddrForm && (
              <form
                onSubmit={handleSaveAddress}
                className="bg-white border border-[#eadcc8] rounded-2xl p-6 max-w-2xl grid grid-cols-1 sm:grid-cols-2 gap-4"
              >
                <input
                  type="text"
                  required
                  placeholder="Label (Home / Office)"
                  value={addrForm.label}
                  onChange={(e) => setAddrForm((f) => ({ ...f, label: e.target.value }))}
                  className="px-4 py-2 rounded-xl border border-[#eadcc8] bg-[#fff9f0] text-sm"
                />
                <input
                  type="text"
                  required
                  placeholder="Full Name"
                  value={addrForm.fullName}
                  onChange={(e) => setAddrForm((f) => ({ ...f, fullName: e.target.value }))}
                  className="px-4 py-2 rounded-xl border border-[#eadcc8] bg-[#fff9f0] text-sm"
                />
                <textarea
                  required
                  rows={2}
                  placeholder="Full Address"
                  value={addrForm.address}
                  onChange={(e) => setAddrForm((f) => ({ ...f, address: e.target.value }))}
                  className="sm:col-span-2 px-4 py-2 rounded-xl border border-[#eadcc8] bg-[#fff9f0] text-sm"
                />
                <input
                  type="text"
                  required
                  placeholder="District"
                  value={addrForm.district}
                  onChange={(e) => setAddrForm((f) => ({ ...f, district: e.target.value }))}
                  className="px-4 py-2 rounded-xl border border-[#eadcc8] bg-[#fff9f0] text-sm"
                />
                <input
                  type="text"
                  required
                  placeholder="PIN Code"
                  maxLength={6}
                  value={addrForm.pinCode}
                  onChange={(e) => setAddrForm((f) => ({ ...f, pinCode: e.target.value }))}
                  className="px-4 py-2 rounded-xl border border-[#eadcc8] bg-[#fff9f0] text-sm tabular-nums"
                />
                <div className="sm:col-span-2">
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-full bg-[#c69a45] text-white text-xs font-semibold cursor-pointer"
                  >
                    Save Address
                  </button>
                </div>
              </form>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {currentUser.addresses.map((addr) => (
                <div
                  key={addr.id}
                  className="bg-white border border-[#eadcc8] rounded-2xl p-5 flex justify-between gap-4"
                >
                  <div className="text-sm space-y-1">
                    <div className="font-semibold text-[#4a2c20]">{addr.label}</div>
                    <div className="text-[#6f5245]">{addr.fullName}</div>
                    <div className="text-[#6f5245]">
                      {addr.address}, {addr.district}, {addr.state} - {addr.pinCode}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteCustomerAddress(addr.id)}
                    className="p-1.5 text-[#6f5245] hover:text-red-700 self-start cursor-pointer"
                    aria-label="Delete address"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'profile' && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateCustomerProfile(profileForm);
            }}
            className="bg-white border border-[#eadcc8] rounded-2xl p-6 sm:p-8 max-w-lg space-y-4"
          >
            <div>
              <label className="text-xs font-medium text-[#4a2c20] block mb-1">Full Name</label>
              <input
                type="text"
                required
                value={profileForm.name}
                onChange={(e) => setProfileForm((f) => ({ ...f, name: e.target.value }))}
                className="w-full px-4 py-2.5 rounded-xl border border-[#eadcc8] bg-[#fff9f0] text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-[#4a2c20] block mb-1">Mobile Number</label>
              <input
                type="tel"
                required
                value={profileForm.mobile}
                onChange={(e) => setProfileForm((f) => ({ ...f, mobile: e.target.value }))}
                className="w-full px-4 py-2.5 rounded-xl border border-[#eadcc8] bg-[#fff9f0] text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-[#4a2c20] block mb-1">
                WhatsApp Number
              </label>
              <input
                type="tel"
                value={profileForm.whatsapp}
                onChange={(e) => setProfileForm((f) => ({ ...f, whatsapp: e.target.value }))}
                className="w-full px-4 py-2.5 rounded-xl border border-[#eadcc8] bg-[#fff9f0] text-sm"
              />
            </div>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-full bg-[#4a2c20] text-[#fff9f0] text-sm font-semibold cursor-pointer"
            >
              Save Changes
            </button>
          </form>
        )}
      </section>
    </div>
  );
}
