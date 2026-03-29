import { useState, useEffect } from 'react';

function Block({ blocknum, provider }) {
  const [open, setOpen] = useState(false);
  const [block, setBlock] = useState(null);

  function toggle() {
    setOpen(!open);
  }

  useEffect(() => {
    async function getBlock() {
      try {
        const blockInfo = await provider.getBlock(blocknum);
        console.log("Block data:", blockInfo);
        setBlock(blockInfo);
      } catch (error) {
        console.error("Error fetching block:", error);
      }
    }
    if (!block && blocknum >= 0) {
      getBlock();
    }
  }, [block, blocknum, provider]);

  if (!block) return <div>⏳ Loading block #{blocknum}...</div>;

  return (
    <div>
      <hr />
      <button onClick={toggle}>Block #{blocknum}</button>
      {open && (
        <div style={{ marginLeft: '20px', marginTop: '10px' }}>
          <p><strong>Hash:</strong> {block.hash}</p>
          <p><strong>Parent:</strong> {block.parentHash}</p>
          <p><strong>Transactions:</strong> {block.transactions?.length || 0}</p>
          <p><strong>Timestamp:</strong> {new Date(block.timestamp * 1000).toLocaleString()}</p>
        </div>
      )}
    </div>
  );
}

export default Block;