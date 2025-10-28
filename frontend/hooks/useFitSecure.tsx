"use client";

import { ethers } from "ethers";
import { RefObject, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FhevmInstance } from "@/fhevm/fhevmTypes";
import { FhevmDecryptionSignature } from "@/fhevm/FhevmDecryptionSignature";
import { GenericStringStorage } from "@/fhevm/GenericStringStorage";
import { FitSecureABI } from "@/abi/FitSecureABI";
import { FitSecureAddresses } from "@/abi/FitSecureAddresses";

export type ClearValueType = { handle: string; clear: string | bigint | boolean };

type FitSecureInfoType = {
  abi: typeof FitSecureABI.abi;
  address?: `0x${string}`;
  chainId?: number;
  chainName?: string;
};

function getFitSecureByChainId(chainId: number | undefined): FitSecureInfoType {
  if (!chainId) return { abi: FitSecureABI.abi };
  const entry = FitSecureAddresses[chainId.toString() as keyof typeof FitSecureAddresses];
  if (!("address" in entry) || entry.address === ethers.ZeroAddress) {
    return { abi: FitSecureABI.abi, chainId };
  }
  return {
    address: entry?.address as `0x${string}` | undefined,
    chainId: entry?.chainId ?? chainId,
    chainName: entry?.chainName,
    abi: FitSecureABI.abi,
  };
}

export const useFitSecure = (parameters: {
  instance: FhevmInstance | undefined;
  fhevmDecryptionSignatureStorage: GenericStringStorage;
  chainId: number | undefined;
  ethersSigner: ethers.JsonRpcSigner | undefined;
  ethersReadonlyProvider: ethers.ContractRunner | undefined;
  sameChain: RefObject<(chainId: number | undefined) => boolean>;
  sameSigner: RefObject<(ethersSigner: ethers.JsonRpcSigner | undefined) => boolean>;
}) => {
  const { instance, fhevmDecryptionSignatureStorage, chainId, ethersSigner, ethersReadonlyProvider, sameChain, sameSigner } = parameters;

  const [scoreHandle, setScoreHandle] = useState<string | undefined>(undefined);
  const [clearScore, setClearScore] = useState<ClearValueType | undefined>(undefined);
  const clearScoreRef = useRef<ClearValueType>(undefined);
  const [message, setMessage] = useState<string>("");
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isDecrypting, setIsDecrypting] = useState<boolean>(false);

  const fitRef = useRef<FitSecureInfoType | undefined>(undefined);
  const isRefreshingRef = useRef<boolean>(isRefreshing);
  const isSubmittingRef = useRef<boolean>(isSubmitting);
  const isDecryptingRef = useRef<boolean>(isDecrypting);

  const isDecrypted = scoreHandle && scoreHandle === clearScore?.handle;

  const fit = useMemo(() => {
    const c = getFitSecureByChainId(chainId);
    fitRef.current = c;
    // Show message only when chainId is defined AND this chain has no configured address
    if (chainId !== undefined) {
      const entry = FitSecureAddresses[chainId.toString() as keyof typeof FitSecureAddresses] as
        | { address: string; chainId: number; chainName?: string }
        | undefined;
      if (!entry || entry.address === ethers.ZeroAddress) {
        setMessage(`⚠️ FitSecure contract not found on this network (Chain ID: ${chainId}). Please switch to a supported network.`);
      } else {
        setMessage("✓ Connected to FitSecure contract successfully!");
      }
    } else {
      setMessage("Please connect your wallet to get started.");
    }
    return c;
  }, [chainId]);

  const isDeployed = useMemo(() => {
    if (!fit) return undefined;
    return Boolean(fit.address) && fit.address !== ethers.ZeroAddress;
  }, [fit]);

  const canGetScore = useMemo(() => fit.address && ethersSigner && !isRefreshing, [fit.address, ethersSigner, isRefreshing]);

  const refreshScoreHandle = useCallback(() => {
    if (isRefreshingRef.current) return;
    // Require signer to resolve the correct user address for getUserScore
    if (!fitRef.current?.chainId || !fitRef.current?.address || !ethersSigner) {
      setScoreHandle(undefined);
      return;
    }
    isRefreshingRef.current = true;
    setIsRefreshing(true);

    const thisChainId = fitRef.current.chainId;
    const thisAddress = fitRef.current.address;
    const contract = new ethers.Contract(thisAddress, fitRef.current.abi, ethersSigner);

    (contract as any)
      .getUserScore(ethersSigner.address)
      .then((value: string) => {
        if (sameChain.current(thisChainId) && thisAddress === fitRef.current?.address) {
          setScoreHandle(value);
        }
        isRefreshingRef.current = false;
        setIsRefreshing(false);
      })
      .catch((e: unknown) => {
        setMessage("❌ Failed to retrieve your encrypted score. Error: " + (e as Error).message);
        isRefreshingRef.current = false;
        setIsRefreshing(false);
      });
  }, [ethersSigner, sameChain]);

  useEffect(() => {
    refreshScoreHandle();
  }, [refreshScoreHandle]);

  const canDecrypt = useMemo(() => {
    return (
      fit.address && instance && ethersSigner && !isRefreshing && !isDecrypting && scoreHandle && scoreHandle !== ethers.ZeroHash && scoreHandle !== clearScore?.handle
    );
  }, [fit.address, instance, ethersSigner, isRefreshing, isDecrypting, scoreHandle, clearScore]);

  const decryptScoreHandle = useCallback(() => {
    if (isRefreshingRef.current || isDecryptingRef.current) return;
    if (!fit.address || !instance || !ethersSigner) return;
    if (scoreHandle === clearScoreRef.current?.handle) return;
    if (!scoreHandle) {
      setClearScore(undefined);
      clearScoreRef.current = undefined;
      return;
    }
    if (scoreHandle === ethers.ZeroHash) {
      setClearScore({ handle: scoreHandle, clear: BigInt(0) });
      clearScoreRef.current = { handle: scoreHandle, clear: BigInt(0) };
      return;
    }

    const thisChainId = chainId;
    const thisAddress = fit.address;
    const thisHandle = scoreHandle;
    const thisSigner = ethersSigner;

    isDecryptingRef.current = true;
    setIsDecrypting(true);
    setMessage("🔓 Initiating decryption process...");

    const run = async () => {
      const isStale = () => thisAddress !== fitRef.current?.address || !sameChain.current(thisChainId) || !sameSigner.current(thisSigner);
      try {
        const sig = await FhevmDecryptionSignature.loadOrSign(
          instance,
          [fit.address as `0x${string}`],
          ethersSigner,
          fhevmDecryptionSignatureStorage
        );
        if (!sig) {
          setMessage("❌ Unable to create decryption signature. Please try again.");
          return;
        }
        if (isStale()) {
          setMessage("⚠️ Decryption cancelled - chain or account changed.");
          return;
        }
        setMessage("🔐 Decrypting your fitness score...");
        const res = await instance.userDecrypt(
          [{ handle: thisHandle, contractAddress: thisAddress! }],
          sig.privateKey,
          sig.publicKey,
          sig.signature,
          sig.contractAddresses,
          sig.userAddress,
          sig.startTimestamp,
          sig.durationDays
        );
        setMessage("✓ Decryption completed successfully!");
        if (isStale()) {
          setMessage("⚠️ Decryption cancelled - chain or account changed.");
          return;
        }
        setClearScore({ handle: thisHandle, clear: res[thisHandle] });
        clearScoreRef.current = { handle: thisHandle, clear: res[thisHandle] };
        setMessage(`🎉 Your fitness score is: ${clearScoreRef.current.clear} points!`);
      } finally {
        isDecryptingRef.current = false;
        setIsDecrypting(false);
      }
    };

    run();
  }, [fhevmDecryptionSignatureStorage, ethersSigner, fit.address, instance, scoreHandle, chainId, sameChain, sameSigner]);

  const canSubmit = useMemo(() => fit.address && instance && ethersSigner && !isSubmitting && !isRefreshing, [fit.address, instance, ethersSigner, isSubmitting, isRefreshing]);

  const submitMetrics = useCallback((steps: number, heartRate: number, sleepMinutes: number) => {
    if (isRefreshingRef.current || isSubmittingRef.current) return;
    if (!fit.address || !instance || !ethersSigner) return;

    const thisChainId = chainId;
    const thisAddress = fit.address;
    const thisSigner = ethersSigner;
    const contract = new ethers.Contract(thisAddress, fit.abi, thisSigner);

    isSubmittingRef.current = true;
    setIsSubmitting(true);
    setMessage(`🔄 Preparing to encrypt and submit your fitness data...`);

    const run = async () => {
      await new Promise((resolve) => setTimeout(resolve, 100));
      const isStale = () => thisAddress !== fitRef.current?.address || !sameChain.current(thisChainId) || !sameSigner.current(thisSigner);

      try {
        const input = instance.createEncryptedInput(thisAddress!, thisSigner.address);
        input.add32(BigInt(steps));
        input.add32(BigInt(heartRate));
        input.add32(BigInt(sleepMinutes));
        const enc = await input.encrypt();

        if (isStale()) {
          setMessage("⚠️ Submission cancelled - chain or account changed.");
          return;
        }
        setMessage("📤 Submitting encrypted metrics to blockchain...");
        const tx = await (contract as any).submitMetrics(enc.handles[0], enc.handles[1], enc.handles[2], enc.inputProof);
        setMessage(`⏳ Transaction submitted! Waiting for confirmation... (${tx.hash.substring(0, 10)}...)`);
        const receipt = await tx.wait();
        setMessage(`✓ Metrics submitted successfully! Your fitness score has been updated.`);
        if (isStale()) return;
        refreshScoreHandle();
      } catch (e: unknown) {
        setMessage(`❌ Failed to submit metrics: ${(e as Error).message}`);
      } finally {
        isSubmittingRef.current = false;
        setIsSubmitting(false);
      }
    };

    run();
  }, [ethersSigner, fit.address, fit.abi, instance, chainId, refreshScoreHandle, sameChain, sameSigner]);

  return {
    contractAddress: fit.address,
    isDeployed,
    canGetScore,
    canSubmit,
    canDecrypt,
    refreshScoreHandle,
    submitMetrics,
    decryptScoreHandle,
    isRefreshing,
    isSubmitting,
    isDecrypting,
    scoreHandle,
    clear: clearScore?.clear,
    message,
  };
};
