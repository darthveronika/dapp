import { useState, useEffect } from "react";
import Block from "./Block";

function BlockExplorer({ provider }) {
  const [blockNumber, setBlockNumber] = useState(0);

  useEffect(() => {
    async function getBlockNumber() {
      try {
        const latest = await provider.getBlockNumber();
        console.log("Latest block:", latest);
        setBlockNumber(latest);
      } catch (error) {
        console.error("Error:", error);
      }
    }
    getBlockNumber();
  }, [provider]);

  return (
    <div className="container">
      <h2>Block Explorer</h2>
      <p>Latest Block: <strong>{blockNumber}</strong></p>
      <Block blocknum={blockNumber} provider={provider} />
      <Block blocknum={blockNumber - 1} provider={provider} />
      <Block blocknum={blockNumber - 2} provider={provider} />
    </div>
  );
}

export default BlockExplorer;