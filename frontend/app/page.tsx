"use client";

import { useMemo, useState } from "react";
import { useApp } from "./AppContext";

const ACTIONS = [
  { value: 1, label: "🚴 Low-Carbon Travel", icon: "🚴", desc: "Choose walking, cycling, or public transport" },
  { value: 2, label: "♻️ Waste Sorting", icon: "♻️", desc: "Properly sort household waste" },
  { value: 3, label: "💧 Energy & Water Saving", icon: "💧", desc: "Save water and electricity" },
  { value: 4, label: "🔄 Reuse", icon: "🔄", desc: "Reduce single-use items" }
];

export default function HomePage() {
  const {
    provider,
    signer,
    address,
    instance,
    fhevmStatus,
    contractAddress,
    combo,
    todayChecked,
    checkIn,
    isBusy,
    connect
  } = useApp();

  const [action, setAction] = useState<number>(1);
  const [showSuccess, setShowSuccess] = useState(false);

  const canCheckIn = useMemo(() => {
    return Boolean(instance && signer && contractAddress && !todayChecked && !isBusy);
  }, [instance, signer, contractAddress, todayChecked, isBusy]);

  const onCheckIn = async () => {
    if (!instance || !signer) return;
    await checkIn(action);
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  if (!provider || !signer) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center">
        <div className="text-center space-y-6 p-8 animate-fadeIn">
          <div className="text-7xl mb-4 animate-bounce">🌍</div>
          <h2 className="text-4xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
            Connect Your Wallet
          </h2>
          <p className="text-lg text-gray-600">Start your green check-in journey</p>
          <div className="text-sm text-gray-500">Please install and unlock MetaMask</div>
          <div>
            <button
              onClick={connect}
              className="mt-2 px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-semibold shadow-md hover:shadow-lg transition-all duration-200"
            >
              🔌 Connect Wallet
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[80vh] py-8">
      <div className="max-w-6xl mx-auto px-4 space-y-6">
        {/* Account Info Bar */}
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-xl p-6 border border-emerald-100 animate-fadeIn">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center text-2xl">
                👤
              </div>
              <div>
                <div className="text-sm text-gray-500">My Account</div>
                <div className="font-mono font-semibold text-emerald-700">
                  {address.slice(0, 6)}...{address.slice(-4)}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="px-4 py-2 rounded-full bg-emerald-100 text-emerald-700 text-sm font-medium">
                {fhevmStatus === "ready" ? "✅ FHEVM Ready" : `⏳ ${fhevmStatus}`}
              </div>
            </div>
          </div>
        </div>

        {/* Check-in Success Animation */}
        {showSuccess && (
          <div className="fixed inset-0 flex items-center justify-center z-50 bg-black/20 backdrop-blur-sm animate-fadeIn">
            <div className="bg-white rounded-3xl shadow-2xl p-12 text-center space-y-6 animate-scaleIn">
              <div className="text-8xl animate-bounce">🎉</div>
              <h3 className="text-3xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
                Check-in Successful!
              </h3>
              <p className="text-lg text-gray-600">You've added a bit of green to the Earth 🌱</p>
              <div className="text-5xl font-bold text-emerald-600">+1</div>
            </div>
          </div>
        )}

        {/* Consecutive Days Card */}
        <div className="bg-gradient-to-br from-emerald-400 to-teal-500 rounded-3xl shadow-2xl p-8 md:p-12 text-white relative overflow-hidden animate-scaleIn">
          <div className="absolute top-0 right-0 text-9xl opacity-10 animate-pulse">🌿</div>
          <div className="relative z-10">
            <div className="text-sm md:text-base font-medium mb-2 opacity-90">Consecutive Check-ins</div>
            <div className="text-6xl md:text-7xl font-bold mb-4">{combo ?? 0} days</div>
            <div className="text-base md:text-lg opacity-90">
              {(combo ?? 0) >= 100 ? "🌳 Environmental Master! Keep it up!" :
               (combo ?? 0) >= 30 ? "🌿 Green Expert! Keep going!" :
               (combo ?? 0) >= 7 ? "🌱 Making Progress! Stay persistent!" :
               "🌍 Start Your Green Journey"}
            </div>
          </div>
        </div>

        {/* Today's Check-in Card */}
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-xl p-6 md:p-8 border border-emerald-100 animate-fadeIn" style={{animationDelay: "100ms"}}>
          <h2 className="text-2xl md:text-3xl font-bold text-gray-800 mb-6 flex items-center gap-3">
            <span className="text-3xl md:text-4xl">📝</span>
            Today's Check-in
          </h2>
          
          <div className="space-y-6">
            {/* Action Selection Grid */}
            <div className="grid grid-cols-2 gap-3 md:gap-4">
              {ACTIONS.map((a) => (
                <button
                  key={a.value}
                  onClick={() => setAction(a.value)}
                  disabled={!canCheckIn}
                  className={`p-4 md:p-6 rounded-2xl border-2 transition-all duration-200 text-left ${
                    action === a.value
                      ? "border-emerald-500 bg-emerald-50 shadow-lg scale-105"
                      : "border-gray-200 hover:border-emerald-300 hover:bg-emerald-50/50"
                  } disabled:opacity-50 disabled:cursor-not-allowed`}
                >
                  <div className="text-3xl md:text-4xl mb-2">{a.icon}</div>
                  <div className="font-semibold text-gray-800 mb-1 text-sm md:text-base">
                    {a.label.split(" ")[1]}
                  </div>
                  <div className="text-xs text-gray-500">{a.desc}</div>
                </button>
              ))}
            </div>

            {/* Check-in Button */}
            <button
              onClick={onCheckIn}
              disabled={!canCheckIn}
              className={`w-full py-4 md:py-5 rounded-2xl font-bold text-lg md:text-xl transition-all duration-200 ${
                todayChecked
                  ? "bg-gray-200 text-gray-500 cursor-not-allowed"
                  : canCheckIn
                  ? "bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-lg hover:shadow-xl hover:scale-105 active:scale-95"
                  : "bg-gray-200 text-gray-400 cursor-not-allowed"
              }`}
            >
              {todayChecked ? "✅ Already Checked In Today" : isBusy ? "⏳ Processing..." : "🚀 Check In On-Chain"}
            </button>

            {todayChecked && (
              <div className="text-center text-sm md:text-base text-emerald-600 font-medium animate-fadeIn">
                ✨ Come back tomorrow to continue your green journey!
              </div>
            )}
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 animate-fadeIn" style={{animationDelay: "200ms"}}>
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-4 md:p-6 border border-emerald-100 text-center">
            <div className="text-3xl md:text-4xl mb-2">🌱</div>
            <div className="text-xl md:text-2xl font-bold text-emerald-600">{combo ?? 0}</div>
            <div className="text-xs md:text-sm text-gray-500">Consecutive Days</div>
          </div>
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-4 md:p-6 border border-emerald-100 text-center">
            <div className="text-3xl md:text-4xl mb-2">📊</div>
            <div className="text-xl md:text-2xl font-bold text-emerald-600">
              {todayChecked ? "Completed" : "Pending"}
            </div>
            <div className="text-xs md:text-sm text-gray-500">Today's Status</div>
          </div>
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-4 md:p-6 border border-emerald-100 text-center">
            <div className="text-3xl md:text-4xl mb-2">🏆</div>
            <div className="text-xl md:text-2xl font-bold text-emerald-600">
              {(combo ?? 0) >= 100 ? 3 : (combo ?? 0) >= 30 ? 2 : (combo ?? 0) >= 7 ? 1 : 0}
            </div>
            <div className="text-xs md:text-sm text-gray-500">Badges Earned</div>
          </div>
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-4 md:p-6 border border-emerald-100 text-center">
            <div className="text-3xl md:text-4xl mb-2">🔐</div>
            <div className="text-xl md:text-2xl font-bold text-emerald-600">FHEVM</div>
            <div className="text-xs md:text-sm text-gray-500">Privacy Protection</div>
          </div>
        </div>
      </div>
    </div>
  );
}
