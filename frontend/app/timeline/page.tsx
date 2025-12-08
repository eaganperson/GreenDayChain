"use client";

import { useApp } from "../AppContext";

const ACTIONS = [
  { value: 1, label: "🚴 Low-Carbon Travel", icon: "🚴" },
  { value: 2, label: "♻️ Waste Sorting", icon: "♻️" },
  { value: 3, label: "💧 Energy & Water Saving", icon: "💧" },
  { value: 4, label: "🔄 Reuse", icon: "🔄" }
];

export default function TimelinePage() {
  const {
    provider,
    signer,
    timeline,
    decryptTimeline,
    refreshState,
    isBusy,
    message,
    connect
  } = useApp();

  const onDecrypt = async () => {
    await decryptTimeline();
  };

  if (!provider || !signer) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center">
        <div className="text-center space-y-6 p-8">
          <div className="text-7xl mb-4 animate-bounce">🔒</div>
          <h2 className="text-4xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
            Please Connect Wallet
          </h2>
          <p className="text-lg text-gray-600">View your green timeline</p>
          <button
            onClick={connect}
            className="mt-2 px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-semibold shadow-md hover:shadow-lg transition-all duration-200"
          >
            🔌 Connect Wallet
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[80vh] py-8">
      <div className="max-w-5xl mx-auto px-4 space-y-6">
        {/* Page Title */}
        <div className="text-center space-y-3 mb-8 animate-fadeIn">
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
            My Green Timeline
          </h1>
          <p className="text-gray-600">Every environmental action is permanently recorded on-chain</p>
        </div>

        {/* Action Buttons */}
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-xl p-6 border border-emerald-100 animate-fadeIn" style={{animationDelay: "100ms"}}>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="text-3xl">📅</div>
              <div>
                <div className="font-semibold text-gray-800">History</div>
                <div className="text-sm text-gray-500">{timeline.items.length} records</div>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={onDecrypt}
                disabled={isBusy || !timeline.handles.length}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-purple-500 to-indigo-500 text-white font-medium shadow-md hover:shadow-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                <span>🔓</span>
                <span className="hidden sm:inline">Decrypt Records</span>
              </button>
              <button
                onClick={refreshState}
                disabled={isBusy}
                className="px-6 py-3 rounded-xl bg-gray-100 text-gray-700 font-medium hover:bg-gray-200 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                <span>🔄</span>
                <span className="hidden sm:inline">Refresh</span>
              </button>
            </div>
          </div>
        </div>

        {/* Timeline Content */}
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-xl p-6 md:p-8 border border-emerald-100 animate-fadeIn" style={{animationDelay: "200ms"}}>
          {!timeline.items.length ? (
            <div className="text-center py-16 md:py-20">
              <div className="text-6xl md:text-8xl mb-6 animate-bounce">🌱</div>
              <h3 className="text-xl md:text-2xl font-bold text-gray-800 mb-3">
                No Check-in Records
              </h3>
              <p className="text-gray-500 mb-6">
                Go to the homepage to complete your first green check-in!
              </p>
              <a
                href="/"
                className="inline-block px-8 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-medium shadow-md hover:shadow-lg transition-all duration-200"
              >
                Check In Now →
              </a>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Timeline List */}
              <div className="relative">
                {/* Timeline Vertical Line */}
                <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-gradient-to-b from-emerald-200 via-teal-200 to-emerald-100"></div>
                
                {/* Timeline Items */}
                <div className="space-y-6">
                  {timeline.items.map((it: any, idx: number) => (
                    <div
                      key={`${it.dayKey}`}
                      className="relative pl-16 animate-fadeIn"
                      style={{ animationDelay: `${idx * 50}ms` }}
                    >
                      {/* Timeline Node */}
                      <div className="absolute left-0 w-12 h-12 rounded-full bg-gradient-to-br from-emerald-100 to-teal-100 flex items-center justify-center text-2xl border-4 border-white shadow-md">
                        {it.clear !== undefined ? 
                          ACTIONS.find((a) => a.value === Number(it.clear))?.icon ?? "✨" 
                          : "🔒"}
                      </div>

                      {/* Content Card */}
                      <div className="bg-white rounded-2xl shadow-md hover:shadow-lg transition-all duration-200 p-5 border border-emerald-100">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <div className="font-bold text-lg text-gray-800">
                                Day {it.dayKey}
                              </div>
                              {it.clear !== undefined && (
                                <div className="px-3 py-1 rounded-full bg-gradient-to-r from-emerald-100 to-teal-100 text-emerald-700 font-medium text-sm">
                                  {ACTIONS.find((a) => a.value === Number(it.clear))?.label.split(" ")[1] ?? `#${String(it.clear)}`}
                                </div>
                              )}
                            </div>
                            <div className="text-sm text-gray-500 flex items-center gap-2">
                              <span>🕐</span>
                              <span>{new Date(it.timestamp * 1000).toLocaleString("en-US", {
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                              })}</span>
                            </div>
                          </div>
                          
                          {it.clear === undefined && (
                            <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gray-100 text-gray-500 font-medium text-sm">
                              <span>🔒</span>
                              <span>Pending Decryption</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Message Notification */}
          {message && (
            <div className="mt-6 p-4 rounded-xl bg-blue-50 border border-blue-100 text-blue-700 text-sm animate-fadeIn">
              <div className="flex items-center gap-2">
                <span>💡</span>
                <span>{message}</span>
              </div>
            </div>
          )}
        </div>

        {/* Privacy Notice */}
        <div className="bg-gradient-to-r from-purple-50 to-indigo-50 rounded-3xl shadow-lg p-6 md:p-8 border border-purple-100 animate-fadeIn" style={{animationDelay: "300ms"}}>
          <div className="flex items-start gap-4">
            <div className="text-4xl">🔐</div>
            <div className="flex-1">
              <h3 className="font-bold text-lg text-gray-800 mb-2">Privacy Protection Notice</h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                Your environmental action types are stored on-chain using <span className="font-semibold text-purple-700">FHEVM fully homomorphic encryption</span>.
                Only you have decryption permissions. No one else can view your specific action content, fully protecting your privacy.
                Click the "Decrypt Records" button and use your wallet signature to view the plaintext.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

