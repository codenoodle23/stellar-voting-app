import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { isConnected, requestAccess, getAddress, signTransaction } from "@stellar/freighter-api";
import {
  TransactionBuilder,
  Contract,
  Networks,
  scValToNative,
  nativeToScVal,
  rpc,
} from "@stellar/stellar-sdk";

const CONTRACT_ID = "CBPAP6DEHU2YHBW7N2EN2DXDWNALKUFMUQKFC3J5IMYM2WXOVJ3NA5GT";
const NETWORK_PASSPHRASE = Networks.TESTNET;
const RPC_URL = "https://soroban-testnet.stellar.org";

const StellarContext = createContext(null);
export const useStellar = () => useContext(StellarContext);

export const StellarProvider = ({ children }) => {
  const [publicKey, setPublicKey] = useState(null);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState(null);
  const [isAdmin, setIsAdmin]     = useState(false);
  const [elections, setElections] = useState([]);

  const server   = new rpc.Server(RPC_URL);
  const contract = new Contract(CONTRACT_ID);

  const invokeRead = async (method, args) => {
    const account = await server.getAccount("GCSSLU3HBGRX7KTNWYIQ6YN6UQWKBBKPO4CPAT3M6UZXKWX6CKVHFBN6");
    const tx = new TransactionBuilder(account, {
      fee: "100",
      networkPassphrase: NETWORK_PASSPHRASE,
    })
      .addOperation(contract.call(method, ...args))
      .setTimeout(30)
      .build();

    const result = await server.simulateTransaction(tx);
    if (rpc.Api.isSimulationError(result)) throw new Error(result.error);
    return scValToNative(result.result?.retval);
  };

  const invokeWrite = async (method, args, key) => {
    const account = await server.getAccount(key);
    const tx = new TransactionBuilder(account, {
      fee: "100",
      networkPassphrase: NETWORK_PASSPHRASE,
    })
      .addOperation(contract.call(method, ...args))
      .setTimeout(30)
      .build();

    const simResult = await server.simulateTransaction(tx);
    if (rpc.Api.isSimulationError(simResult)) throw new Error(simResult.error);

    const preparedTx = rpc.assembleTransaction(tx, simResult).build();
    const { signedTxXdr } = await signTransaction(preparedTx.toXDR(), {
      networkPassphrase: NETWORK_PASSPHRASE,
    });
    const signedTx   = TransactionBuilder.fromXDR(signedTxXdr, NETWORK_PASSPHRASE);
    const sendResult = await server.sendTransaction(signedTx);

    let getResult;
    do {
      await new Promise(r => setTimeout(r, 2000));
      getResult = await server.getTransaction(sendResult.hash);
    } while (getResult.status === "NOT_FOUND");

    if (getResult.status === "FAILED") throw new Error("Transaction failed");
    return getResult;
  };

  const loadElections = useCallback(async () => {
    try {
      const data = await invokeRead("get_elections", []);
      setElections(data || []);
    } catch (err) {
      console.error("Failed to load elections:", err);
    }
  }, []);

  const connectWallet = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // Check if Freighter is installed
      const { isConnected: connected } = await isConnected();
      if (!connected) {
        setError("Freighter wallet not found. Please install it from freighter.app");
        setLoading(false);
        return;
      }

      // Request access
      await requestAccess();

      // Get address
      const { address } = await getAddress();
      setPublicKey(address);

      // Check admin
      const adminKey = await invokeRead("get_admin", []);
      setIsAdmin(adminKey === address);

      await loadElections();
      setLoading(false);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }, [loadElections]);

  const vote = async (electionId, candidateId) => {
    await invokeWrite("vote", [
      nativeToScVal(publicKey, { type: "address" }),
      nativeToScVal(electionId, { type: "u32" }),
      nativeToScVal(candidateId, { type: "u32" }),
    ], publicKey);
    await loadElections();
  };

  const createElection = async (name) => {
    await invokeWrite("create_election", [
      nativeToScVal(publicKey, { type: "address" }),
      nativeToScVal(name, { type: "string" }),
    ], publicKey);
    await loadElections();
  };

  const addCandidate = async (electionId, name) => {
    await invokeWrite("add_candidate", [
      nativeToScVal(publicKey, { type: "address" }),
      nativeToScVal(electionId, { type: "u32" }),
      nativeToScVal(name, { type: "string" }),
    ], publicKey);
    await loadElections();
  };

  const setElectionStatus = async (electionId, isOpen) => {
    await invokeWrite("set_election_status", [
      nativeToScVal(publicKey, { type: "address" }),
      nativeToScVal(electionId, { type: "u32" }),
      nativeToScVal(isOpen, { type: "bool" }),
    ], publicKey);
    await loadElections();
  };

  useEffect(() => {
    const autoConnect = async () => {
      try {
        const { isConnected: connected } = await isConnected();
        if (connected) await connectWallet();
        else setLoading(false);
      } catch {
        setLoading(false);
      }
    };
    autoConnect();
  }, [connectWallet]);

  return (
    <StellarContext.Provider value={{
      publicKey, loading, error, isAdmin, elections,
      connectWallet, vote, createElection, addCandidate,
      setElectionStatus, loadElections,
    }}>
      {children}
    </StellarContext.Provider>
  );
};
