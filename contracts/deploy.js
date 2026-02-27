const deployContract = async () => {
    console.log('Deploying BitcoinActivation contract to Bitcoin Layer 1...');
    
    if (typeof window.opnet === 'undefined') {
        throw new Error('OP_NET Wallet not found');
    }

    try {
        const accounts = await window.opnet.request({ method: 'eth_requestAccounts' });
        const deployer = accounts[0];

        const contractBytecode = '0x...';
        
        const txParams = {
            from: deployer,
            data: contractBytecode,
            gas: '0x100000',
        };

        const txHash = await window.opnet.request({
            method: 'eth_sendTransaction',
            params: [txParams],
        });

        console.log('Transaction hash:', txHash);
        console.log('Waiting for confirmation...');

        const receipt = await waitForTransactionReceipt(txHash);
        console.log('Contract deployed at:', receipt.contractAddress);
        
        return receipt.contractAddress;
    } catch (error) {
        console.error('Deployment failed:', error);
        throw error;
    }
};

const waitForTransactionReceipt = async (txHash) => {
    return new Promise((resolve, reject) => {
        const checkReceipt = async () => {
            try {
                const receipt = await window.opnet.request({
                    method: 'eth_getTransactionReceipt',
                    params: [txHash],
                });

                if (receipt) {
                    resolve(receipt);
                } else {
                    setTimeout(checkReceipt, 2000);
                }
            } catch (error) {
                reject(error);
            }
        };
        checkReceipt();
    });
};

export { deployContract };
