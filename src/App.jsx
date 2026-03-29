import { ethers } from "ethers";
import { useEffect } from "react";
import './App.css';
import BalanceReader from "./BalanceReader";
import BlockExplorer from "./BlockExplorer";
import VendingMachine from "./VendingMachine";

const providerUrl = 'https://ethereum-sepolia-rpc.publicnode.com';
const provider = new ethers.JsonRpcProvider(providerUrl);

function App() {
  useEffect(() => {
    async function checkNetwork() {
      try {
        const network = await provider.getNetwork();
        console.log("✅ Connected to network:", network);
      } catch (error) {
        console.error("❌ Error connecting to network:", error);
      }
    }
    checkNetwork();
  }, []);

  return (
    <div className="container">
      <h1>Ethers Tutorial App</h1>
      
      <BalanceReader provider={provider} />
      <BlockExplorer provider={provider} />
      <VendingMachine provider={provider} />
    </div>
  );
}

export default App;