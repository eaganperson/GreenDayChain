"use client";

import { useState } from "react";
import { ethers } from "ethers";
import { useApp } from "../AppContext";
import { GreenDayCoreABI } from "@/abi/GreenDayCoreABI";
import { GreenDayCoreAddresses } from "@/abi/GreenDayCoreAddresses";

const BADGES = [
  { 
    days: 1, 
    name: "🌱 Sprout", 
    desc: "Check in for 1 consecutive day",
    color: "from-green-100 to-emerald-100",
    textColor: "text-green-700",
    bgColor: "bg-green-50"
  },
  { 
    days: 30, 
    name: "🌿 Leaf", 
    desc: "Check in for 30 consecutive days",
    color: "from-emerald-100 to-teal-100",
    textColor: "text-emerald-700",
    bgColor: "bg-emerald-50"
  },
  { 
    days: 100, 
    name: "🌳 Tree", 
    desc: "Check in for 100 consecutive days",
    color: "from-teal-100 to-cyan-100",
    textColor: "text-teal-700",
    bgColor: "bg-teal-50"
  }
];

export default function AchievementsPage() {
  const {
    provider,
    signer,
    chainId,
    combo,
    timeline,
    connect
  } = useApp();
  const [claiming, setClaiming] = useState(false);
  const [tip, setTip] = useState<string>("");

  if (!provider || !signer) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center">
        <div className="text-center space-y-6 p-8">
          <div className="text-7xl mb-4 animate-bounce">🏆</div>
          <h2 className="text-4xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
            Please Connect Wallet
          </h2>
          <p className="text-lg text-gray-600">View your environmental achievements</p>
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

  const achievedBadges = BADGES.filter(badge => (combo ?? 0) >= badge.days);
  const nextBadge = BADGES.find(badge => (combo ?? 0) < badge.days);
  const progress = nextBadge ? ((combo ?? 0) / nextBadge.days) * 100 : 100;

  return (
    <div className="min-h-[80vh] py-8">
      <div className="max-w-5xl mx-auto px-4 space-y-6">
        {/* Page Title */}
        <div className="text-center space-y-3 mb-8 animate-fadeIn">
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
            My Achievements
          </h1>
          <p className="text-gray-600">Stay green, earn honors</p>
        </div>

        {/* Overall Statistics */}
        <div className="bg-gradient-to-br from-emerald-400 to-teal-500 rounded-3xl shadow-2xl p-8 md:p-12 text-white animate-scaleIn">
          <div className="grid md:grid-cols-3 gap-6 md:gap-8">
            <div className="text-center">
              <div className="text-5xl md:text-6xl font-bold mb-2">{combo ?? 0}</div>
              <div className="text-sm md:text-base opacity-90">Consecutive Days</div>
            </div>
            <div className="text-center">
              <div className="text-5xl md:text-6xl font-bold mb-2">{timeline.items.length}</div>
              <div className="text-sm md:text-base opacity-90">Total Check-ins</div>
            </div>
            <div className="text-center">
              <div className="text-5xl md:text-6xl font-bold mb-2">{achievedBadges.length}</div>
              <div className="text-sm md:text-base opacity-90">Badges Earned</div>
            </div>
          </div>
        </div>

        {/* Badge Display */}
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-xl p-6 md:p-8 border border-emerald-100 animate-fadeIn" style={{animationDelay: "100ms"}}>
          <h2 className="text-2xl md:text-3xl font-bold text-gray-800 mb-6 flex items-center gap-3">
            <span className="text-3xl md:text-4xl">🏆</span>
            Achievement Badges
          </h2>
          
          <div className="space-y-4 md:space-y-6">
            {BADGES.map((badge, index) => {
              const achieved = (combo ?? 0) >= badge.days;
              const canClaimTier1 = achieved && badge.days === 1;
              return (
                <div
                  key={badge.days}
                  className={`p-6 md:p-8 rounded-2xl border-2 transition-all duration-300 animate-fadeIn ${
                    achieved
                      ? `border-emerald-400 bg-gradient-to-r ${badge.color} shadow-lg hover:shadow-xl`
                      : "border-gray-200 bg-gray-50 opacity-60 hover:opacity-80"
                  }`}
                  style={{animationDelay: `${(index + 1) * 100}ms`}}
                >
                  <div className="flex items-center gap-6">
                    <div className={`text-6xl md:text-7xl ${achieved ? "animate-bounce" : "grayscale"}`}>
                      {badge.name.split(" ")[0]}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className={`font-bold text-xl md:text-2xl ${achieved ? badge.textColor : "text-gray-400"}`}>
                          {badge.name}
                        </h3>
                        {achieved && (
                          <span className="px-3 py-1 rounded-full bg-white text-emerald-600 text-sm font-medium shadow-sm">
                            Unlocked
                          </span>
                        )}
                      </div>
                      <p className={`text-sm md:text-base mb-3 ${achieved ? "text-gray-600" : "text-gray-400"}`}>
                        {badge.desc}
                      </p>
                      {achieved ? (
                        <div className="flex items-center gap-2 text-sm text-emerald-600">
                          <span>✓</span>
                          <span className="font-medium">Requirements met! Check the Timeline in the top navigation to view and keep going</span>
                        </div>
                      ) : (
                        <div className="text-sm text-gray-500">
                          <span className="font-bold text-gray-700">{badge.days - (combo ?? 0)}</span> more days to unlock
                        </div>
                      )}
                    </div>
                    {achieved && (
                      <div className="text-4xl animate-pulse">✨</div>
                    )}
                  </div>
                  {canClaimTier1 && (
                    <div className="mt-4">
                      <button
                        disabled={claiming}
                        onClick={async () => {
                          if (!signer || !chainId) return;
                          try {
                            setClaiming(true);
                            setTip("Sending claim transaction...");
                            const entry = (GreenDayCoreAddresses as any)[String(chainId)];
                            const coreAddr = entry?.address as `0x${string}`;
                            const contract = new ethers.Contract(coreAddr, GreenDayCoreABI.abi, signer);
                            const tx = await contract.claimBadge(1);
                            setTip(`Waiting for transaction confirmation: ${tx.hash}`);
                            await tx.wait();
                            setTip("Claim successful! Check your wallet for the badge NFT!");
                          } catch (e: any) {
                            setTip(`Claim failed: ${e?.shortMessage || e?.message || String(e)}`);
                          } finally {
                            setClaiming(false);
                          }
                        }}
                        className="px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-medium shadow-md hover:shadow-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        🎁 Claim "Sprout" Badge
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
            {tip && (
              <div className="p-3 rounded-xl bg-blue-50 text-blue-700 text-sm">
                {tip}
              </div>
            )}
          </div>
        </div>

        {/* Next Goal */}
        {nextBadge && (
          <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-xl p-6 md:p-8 border border-emerald-100 animate-fadeIn" style={{animationDelay: "400ms"}}>
            <h2 className="text-xl md:text-2xl font-bold text-gray-800 mb-6 flex items-center gap-3">
              <span className="text-2xl md:text-3xl">🎯</span>
              Next Goal
            </h2>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="text-4xl">{nextBadge.name.split(" ")[0]}</div>
                  <div>
                    <div className="font-semibold text-gray-800">{nextBadge.name}</div>
                    <div className="text-sm text-gray-500">{nextBadge.desc}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-emerald-600">{combo ?? 0} / {nextBadge.days}</div>
                  <div className="text-xs text-gray-500">{nextBadge.days - (combo ?? 0)} days remaining</div>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="relative h-4 bg-gray-200 rounded-full overflow-hidden">
                <div 
                  className="absolute top-0 left-0 h-full bg-gradient-to-r from-emerald-400 to-teal-400 rounded-full transition-all duration-500 animate-pulse"
                  style={{ width: `${Math.min(progress, 100)}%` }}
                ></div>
              </div>
              
              <div className="text-center text-sm text-emerald-600 font-medium">
                {Math.round(progress)}% Complete
              </div>
            </div>
          </div>
        )}

        {/* Motivation Card */}
        <div className="bg-gradient-to-r from-amber-50 to-orange-50 rounded-3xl shadow-lg p-6 md:p-8 border border-amber-100 animate-fadeIn" style={{animationDelay: "500ms"}}>
          <div className="flex items-start gap-4">
            <div className="text-4xl md:text-5xl">💪</div>
            <div className="flex-1">
              <h3 className="font-bold text-lg md:text-xl text-gray-800 mb-3">Persistence is Victory!</h3>
              <p className="text-sm md:text-base text-gray-600 leading-relaxed mb-4">
                Every day of persistence makes the Earth a better place. Your environmental actions not only protect the environment,
                but also inspire those around you to join the green lifestyle. Keep it up! 🌍
              </p>
              <div className="flex flex-wrap gap-2">
                <span className="px-3 py-1 rounded-full bg-white text-emerald-600 text-sm font-medium shadow-sm">
                  #GreenPioneer
                </span>
                <span className="px-3 py-1 rounded-full bg-white text-teal-600 text-sm font-medium shadow-sm">
                  #GreenLife
                </span>
                <span className="px-3 py-1 rounded-full bg-white text-cyan-600 text-sm font-medium shadow-sm">
                  #KeepCheckingIn
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

