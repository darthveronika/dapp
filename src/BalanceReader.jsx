import { ethers } from "ethers";
import { useState } from 'react';

function BalanceReader({ provider }) {
  const [address, setAddress] = useState("");
  const [balance, setBalance] = useState("0");

  async function onChange(evt) {
    const addr = evt.target.value;
    console.log("address:", addr);
    setAddress(addr);

    try {
      if (addr.length === 42 && addr.startsWith('0x')) {
        const balanceBig = await provider.getBalance(addr);
        console.log("balance (wei):", balanceBig);
        const formatted = ethers.formatEther(balanceBig);
        setBalance(parseFloat(formatted).toFixed(4));
      }
    } catch (err) {
      console.log("Error:", err);
    }
  }

  return (
    <div className="container wallet">
      <h2>Balance Reader</h2>
      <label className="label">
        Address: 
        <input 
          placeholder="0x..." 
          value={address} 
          onChange={onChange}
        />
      </label>
      <div className="balance">Balance: {balance} ETH</div>
    </div>
  );
}

export default BalanceReader;