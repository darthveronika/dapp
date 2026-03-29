import { useState, useEffect } from "react";
import { ethers } from "ethers";

const vmContractAddress = "0x0D17C16BB7bD73Ef868cD452A1B10D069685249f";
const abi = [
  "function symbol() view returns(string)",
  "function getVendingMachineBalance() view returns(uint)",
  "function balanceOf(address addr) view returns(uint)",
  "function purchase(uint amount) payable returns()"
];

function VendingMachine({ provider }) {
  const [writableContract, setWritableContract] = useState(null);
  const [address, setAddress] = useState("");
  const [symbol, setSymbol] = useState("");
  const [cupsInMachine, setCupsInMachine] = useState("0");
  const [purchaseCups, setPurchaseCups] = useState("");
  const [accountCups, setAccountCups] = useState("0");

  const setValue = (setter) => (evt) => setter(evt.target.value);

  useEffect(() => {
    if (symbol) return; 
    
    let cancelled = false;
    
    async function loadContractData() {
      try {
        const readOnly = new ethers.Contract(vmContractAddress, abi, provider);
        const sym = await readOnly.symbol();
        if (!cancelled) setSymbol(sym);
        
        const total = await readOnly.getVendingMachineBalance();
        if (!cancelled) setCupsInMachine(total.toString());
      } catch (e) {
        console.error("Contract read error:", e);
      }
    }
    
    loadContractData();
    return () => { cancelled = true; }; 
  }, [symbol, provider]);

  useEffect(() => {
    if (!writableContract || !address) return;
    
    let cancelled = false;
    
    async function loadBalance() {
      try {
        const bal = await writableContract.balanceOf(address);
        if (!cancelled) setAccountCups(bal.toString());
      } catch (err) {
        console.error("Balance error:", err);
      }
    }
    
    loadBalance();
    return () => { cancelled = true; };
  }, [writableContract, address]);

  async function connectWallet(evt) {
    evt.preventDefault();
    try {
      if (typeof window.ethereum === 'undefined') {
        alert("Please install MetaMask extension!");
        return;
      }
      const browserProvider = new ethers.BrowserProvider(window.ethereum);
      await browserProvider.send("eth_requestAccounts", []);
      const signer = await browserProvider.getSigner();
      const addr = await signer.getAddress();
      setAddress(addr);
      
      const writable = new ethers.Contract(vmContractAddress, abi, signer);
      setWritableContract(writable);
      console.log("Wallet connected:", addr);
    } catch (err) {
      console.error("Wallet error:", err);
      alert("Ошибка подключения: " + err.message);
    }
  }

  async function purchaseCupcakes(evt) {
    evt.preventDefault();
    if (!writableContract) {
      alert("Сначала подключите кошелёк!");
      return;
    }
    try {
      const amount = parseInt(purchaseCups);
      if (!amount || amount <= 0) {
        alert("Введите корректное количество");
        return;
      }

      const tx = await writableContract.purchase(amount, {
        value: ethers.parseUnits(amount.toString(), 'gwei')
      });
      await tx.wait();
      alert("✅ Purchase successful!");
      
      const bal = await writableContract.balanceOf(address);
      setAccountCups(bal.toString());
      
      const readOnly = new ethers.Contract(vmContractAddress, abi, provider);
      const total = await readOnly.getVendingMachineBalance();
      setCupsInMachine(total.toString());
    } catch (err) {
      console.error("Purchase error:", err);
      alert("Transaction failed: " + (err.reason || err.message));
    }
  }

  return (
    <div className="container">
      <h2>Vending Machine</h2>
      <div className="balance">TOTAL: {cupsInMachine} {symbol || '...'}</div>
      
      <form>
        <input 
          type="button" 
          value="Connect Wallet"
          onClick={connectWallet}
          className="button"
        />
        
        {address && (
          <div style={{ marginTop: '10px' }}>
            Connected: <strong>{address.slice(0,6)}...{address.slice(-4)}</strong>
          </div>
        )}

        <label className="label">
          Purchase Cupcakes:
          <input
            placeholder="1, 2, 3..."
            value={purchaseCups} 
            onChange={setValue(setPurchaseCups)}
            type="number"
            min="1"
          />
        </label>
        
        <input 
          type="button" 
          value="Purchase"
          onClick={purchaseCupcakes}
          disabled={!writableContract}
          className="button"
        />
      </form>
      
      <div className="balance">YOU HAVE: {accountCups} {symbol || '...'}</div>
    </div>
  );
}

export default VendingMachine;