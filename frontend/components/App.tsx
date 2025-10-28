"use client";

import { useFhevm } from "@/fhevm/useFhevm";
import { useInMemoryStorage } from "@/hooks/useInMemoryStorage";
import { useMetaMaskEthersSigner } from "@/hooks/metamask/useMetaMaskEthersSigner";
import { useFitSecure } from "@/hooks/useFitSecure";
import { useState } from "react";

export const App = () => {
  const { storage: fhevmDecryptionSignatureStorage } = useInMemoryStorage();
  const {
    provider,
    chainId,
    accounts,
    isConnected,
    connect,
    ethersSigner,
    ethersReadonlyProvider,
    sameChain,
    sameSigner,
    initialMockChains,
  } = useMetaMaskEthersSigner();

  const { instance: fhevmInstance, status: fhevmStatus, error: fhevmError } = useFhevm({
    provider,
    chainId,
    initialMockChains,
    enabled: true,
  });

  const fit = useFitSecure({
    instance: fhevmInstance,
    fhevmDecryptionSignatureStorage,
    chainId,
    ethersSigner,
    ethersReadonlyProvider,
    sameChain,
    sameSigner,
  });

  const [steps, setSteps] = useState<string>("8000");
  const [heart, setHeart] = useState<string>("75");
  const [sleep, setSleep] = useState<string>("420");

  const primaryButtonClass =
    "inline-flex items-center justify-center rounded-xl px-6 py-3 font-semibold text-white shadow-lg transition-all duration-300 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none disabled:cursor-not-allowed";

  const secondaryButtonClass =
    "inline-flex items-center justify-center rounded-xl px-6 py-3 font-semibold text-white shadow-lg transition-all duration-300 bg-gradient-to-r from-yellow-400 to-yellow-500 hover:from-yellow-500 hover:to-yellow-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-500 focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none disabled:cursor-not-allowed";

  if (!isConnected) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-yellow-50">
        <div className="text-center">
          <div className="mb-8">
            <h1 className="text-5xl font-bold mb-3 bg-gradient-to-r from-blue-600 to-yellow-500 bg-clip-text text-transparent">
              FitSecure
            </h1>
            <p className="text-xl text-gray-600">Secure Your Fitness Data with FHE Technology</p>
          </div>
          <button className={primaryButtonClass} disabled={isConnected} onClick={connect}>
            <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
            <span className="text-lg">Connect to MetaMask</span>
          </button>
          <p className="mt-4 text-sm text-gray-500">Please connect your wallet to continue</p>
        </div>
      </div>
    );
  }

  const getStatusBadge = (status: string) => {
    const colors: Record<string, string> = {
      ready: "bg-green-100 text-green-800 border-green-200",
      loading: "bg-yellow-100 text-yellow-800 border-yellow-200",
      error: "bg-red-100 text-red-800 border-red-200",
    };
    return colors[status] || "bg-gray-100 text-gray-800 border-gray-200";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-yellow-50 py-8">
      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-blue-600 to-yellow-500 bg-clip-text text-transparent">
            FitSecure Dashboard
          </h1>
          <p className="text-gray-600">Fully Homomorphic Encrypted Fitness Tracking</p>
        </div>

        {/* System Status Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div className="rounded-2xl bg-white border-2 border-blue-100 p-6 card-shadow-hover">
            <div className="flex items-center mb-4">
              <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center mr-4">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <div>
                <p className="font-bold text-lg text-gray-800">FHEVM Status</p>
                <p className="text-sm text-gray-500">Encryption System</p>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Status:</span>
                <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getStatusBadge(fhevmStatus)}`}>
                  {fhevmStatus.toUpperCase()}
                </span>
              </div>
              {fhevmError && (
                <div className="mt-2 p-3 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-xs text-red-700 font-medium">Error: {fhevmError.message}</p>
                </div>
              )}
              {!fhevmError && (
                <div className="mt-2 p-3 bg-green-50 border border-green-200 rounded-lg">
                  <p className="text-xs text-green-700 font-medium">✓ Encryption system is operational</p>
                </div>
              )}
            </div>
          </div>

          <div className="rounded-2xl bg-white border-2 border-yellow-100 p-6 card-shadow-hover">
            <div className="flex items-center mb-4">
              <div className="w-12 h-12 rounded-full bg-yellow-100 flex items-center justify-center mr-4">
                <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div>
                <p className="font-bold text-lg text-gray-800">Smart Contract</p>
                <p className="text-sm text-gray-500">Blockchain Connection</p>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Deployed:</span>
                <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${fit.isDeployed ? 'bg-green-100 text-green-800 border-green-200' : 'bg-red-100 text-red-800 border-red-200'}`}>
                  {fit.isDeployed ? '✓ YES' : '✗ NO'}
                </span>
              </div>
              <div className="mt-2 p-3 bg-gray-50 border border-gray-200 rounded-lg">
                <p className="text-xs text-gray-600 font-mono break-all">
                  {fit.contractAddress ? fit.contractAddress : "Contract not deployed on this network"}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Encrypted Score Card */}
        <div className="rounded-2xl bg-white border-2 border-blue-100 p-6 mb-6 card-shadow-hover">
          <div className="flex items-center mb-4">
            <div className="w-12 h-12 rounded-full bg-gradient-to-r from-blue-400 to-blue-600 flex items-center justify-center mr-4">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
              </svg>
            </div>
            <div className="flex-1">
              <p className="font-bold text-xl text-gray-800">Your Fitness Score</p>
              <p className="text-sm text-gray-500">Encrypted and secure on the blockchain</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl">
              <p className="text-sm font-semibold text-blue-700 mb-1">Encrypted Handle</p>
              <p className="text-xs font-mono text-gray-700 break-all">
                {fit.scoreHandle && fit.scoreHandle !== "0x0000000000000000000000000000000000000000000000000000000000000000" 
                  ? fit.scoreHandle 
                  : "No score data available yet"}
              </p>
            </div>
            <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-xl">
              <p className="text-sm font-semibold text-yellow-700 mb-1">Decrypted Score</p>
              {fit.clear !== undefined && fit.clear !== null ? (
                <p className="text-3xl font-bold text-gray-800">{String(fit.clear)} pts</p>
              ) : (
                <p className="text-sm text-gray-500 italic">Click "Decrypt Score" to reveal your score</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button 
              className={secondaryButtonClass} 
              disabled={!fit.canGetScore} 
              onClick={fit.refreshScoreHandle}
            >
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              Refresh Encrypted Score
            </button>
            <button 
              className={primaryButtonClass} 
              disabled={!fit.canDecrypt} 
              onClick={fit.decryptScoreHandle}
            >
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
              </svg>
              Decrypt Score
            </button>
          </div>
        </div>

        {/* Submit Metrics Card */}
        <div className="rounded-2xl bg-white border-2 border-yellow-100 p-6 mb-6 card-shadow-hover">
          <div className="flex items-center mb-4">
            <div className="w-12 h-12 rounded-full bg-gradient-to-r from-yellow-400 to-yellow-600 flex items-center justify-center mr-4">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <div>
              <p className="font-bold text-xl text-gray-800">Submit Your Fitness Data</p>
              <p className="text-sm text-gray-500">All data is encrypted before submission</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                <svg className="w-4 h-4 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                Steps Taken
              </label>
              <input 
                className="w-full border-2 border-gray-300 rounded-xl p-3 text-lg font-semibold text-gray-800 focus:border-blue-500" 
                type="number" 
                value={steps} 
                onChange={(e) => setSteps(e.target.value)} 
                placeholder="8000"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                <svg className="w-4 h-4 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
                Heart Rate (BPM)
              </label>
              <input 
                className="w-full border-2 border-gray-300 rounded-xl p-3 text-lg font-semibold text-gray-800 focus:border-blue-500" 
                type="number" 
                value={heart} 
                onChange={(e) => setHeart(e.target.value)} 
                placeholder="75"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                <svg className="w-4 h-4 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                </svg>
                Sleep (Minutes)
              </label>
              <input 
                className="w-full border-2 border-gray-300 rounded-xl p-3 text-lg font-semibold text-gray-800 focus:border-blue-500" 
                type="number" 
                value={sleep} 
                onChange={(e) => setSleep(e.target.value)} 
                placeholder="420"
              />
            </div>
          </div>

          <button
            className={`w-full ${primaryButtonClass}`}
            disabled={!fit.canSubmit}
            onClick={() => fit.submitMetrics(Number(steps), Number(heart), Number(sleep))}
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
            Submit Encrypted Metrics
          </button>
        </div>

        {/* Status Message Card */}
        {fit.message && (
          <div className="rounded-2xl bg-gradient-to-r from-blue-50 to-yellow-50 border-2 border-blue-200 p-6 card-shadow-hover">
            <div className="flex items-start">
              <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center mr-4 flex-shrink-0">
                <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="flex-1">
                <p className="font-bold text-gray-800 mb-1">System Status</p>
                <p className="text-gray-700 leading-relaxed">{fit.message}</p>
              </div>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="mt-8 text-center text-sm text-gray-500">
          <p>🔒 All your fitness data is encrypted using Fully Homomorphic Encryption (FHE)</p>
          <p className="mt-1">Your privacy is protected at all times</p>
        </div>
      </div>
    </div>
  );
};
