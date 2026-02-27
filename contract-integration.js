// Contract Integration for Activate Bitcoin App
class BitcoinActivationManager {
    constructor() {
        this.contract = new SimpleBitcoinContract(); // Use simple contract
        this.contractAddress = 'opt1sqz3g3q79r4mf7r4xsh4ffr7r0mlqjne5hy279d48'; // New contract address
        this.isConnected = false;
        this.walletAddress = null;
        
        this.initializeEventListeners();
    }

    // Initialize all event listeners
    initializeEventListeners() {
        // Connect wallet button
        const connectBtn = document.getElementById('connectWalletBtn');
        if (connectBtn) {
            connectBtn.addEventListener('click', () => this.connectWallet());
        }

        // Activate button
        const activateBtn = document.getElementById('activateBtn');
        if (activateBtn) {
            activateBtn.addEventListener('click', () => this.handleActivation());
        }

        // Disconnect button
        const disconnectBtn = document.getElementById('disconnectBtn');
        if (disconnectBtn) {
            disconnectBtn.addEventListener('click', () => this.disconnectWallet());
        }

        // Logo refresh
        const logoRefresh = document.getElementById('logoRefresh');
        if (logoRefresh) {
            logoRefresh.addEventListener('click', () => this.refreshStats());
        }
    }

    // Connect to OPWallet
    async connectWallet() {
        try {
            this.showLoading('connectSection', 'Connecting to wallet...');
            
            // Initialize contract
            await this.contract.initialize(this.contractAddress);
            
            // Connect wallet
            this.walletAddress = await this.contract.connectWallet();
            this.isConnected = true;
            
            // Update UI
            this.showWalletConnected();
            this.loadUserStats();
            this.loadGlobalStats();
            
            // Play sound
            this.playSound('connectSound');
            
        } catch (error) {
            console.error('Wallet connection failed:', error);
            this.showError('Failed to connect wallet: ' + error.message);
            this.hideLoading('connectSection');
        }
    }

    // Handle Bitcoin activation
    async handleActivation() {
        if (!this.isConnected) {
            this.showError('Please connect your wallet first');
            return;
        }

        try {
            this.showActivationFeedback('Activating Bitcoin...', 'loading');
            
            // Get activation fee
            const fee = 100; // 100 sats
            
            // Send activation transaction
            const txHash = await this.contract.activate(fee);
            
            this.showActivationFeedback('Transaction sent! Waiting for confirmation...', 'pending');
            
            // Wait for confirmation
            const receipt = await this.contract.waitForTransaction(txHash);
            
            if (receipt.status === '0x1') {
                // Success!
                this.showActivationFeedback('🔥 Bitcoin Activated Successfully! 🎉', 'success');
                this.playSound('activateSound');
                
                // Update local stats
                const currentActivations = parseInt(localStorage.getItem('userActivations') || '0') + 1;
                localStorage.setItem('userActivations', currentActivations.toString());
                
                const totalActivations = parseInt(localStorage.getItem('totalActivations') || '0') + 1;
                localStorage.setItem('totalActivations', totalActivations.toString());
                
                if (currentActivations === 1) {
                    const totalUsers = parseInt(localStorage.getItem('totalUsers') || '0') + 1;
                    localStorage.setItem('totalUsers', totalUsers.toString());
                }
                
                // Update UI
                this.loadUserStats();
                this.loadGlobalStats();
                this.loadTransactions();
                
                // Add to transaction history
                this.addTransactionToHistory(txHash, 'activation', fee);
                
            } else {
                throw new Error('Transaction failed');
            }
            
        } catch (error) {
            console.error('Activation failed:', error);
            this.showActivationFeedback('❌ Activation Failed: ' + error.message, 'error');
            this.playSound('errorSound');
        }
    }

    // Load user statistics
    async loadUserStats() {
        if (!this.isConnected) return;

        try {
            // Simplified stats - just show activation count
            const activations = localStorage.getItem('userActivations') || '0';
            const userActivationsEl = document.getElementById('userActivations');
            if (userActivationsEl) {
                userActivationsEl.textContent = activations;
            }
            
            const userStatusEl = document.getElementById('userStatus');
            if (userStatusEl) {
                userStatusEl.textContent = parseInt(activations) > 0 ? '🔥 Bitcoin Activator' : 'Bitcoin Holder';
                userStatusEl.className = 'stat-badge ' + (parseInt(activations) > 0 ? 'activator' : 'holder');
            }
            
        } catch (error) {
            console.error('Failed to load user stats:', error);
        }
    }

    // Load global statistics
    async loadGlobalStats() {
        if (!this.isConnected) return;

        try {
            // Simplified global stats
            const totalActivations = localStorage.getItem('totalActivations') || '0';
            const totalUsers = localStorage.getItem('totalUsers') || '0';
            
            const totalActivationsEl = document.getElementById('totalActivations');
            if (totalActivationsEl) {
                totalActivationsEl.textContent = totalActivations;
            }
            
            const totalUsersEl = document.getElementById('totalUsers');
            if (totalUsersEl) {
                totalUsersEl.textContent = totalUsers;
            }
            
        } catch (error) {
            console.error('Failed to load global stats:', error);
        }
    }

    // Load transaction history
    async loadTransactions() {
        if (!this.isConnected) return;

        try {
            const transactionsList = document.getElementById('transactionsList');
            if (!transactionsList) return;
            
            // Get transactions from localStorage (simplified version)
            const transactions = JSON.parse(localStorage.getItem('bitcoinTransactions') || '[]');
            
            if (transactions.length === 0) {
                transactionsList.innerHTML = '<div class="loading" data-i18n="no_transactions">No transactions yet</div>';
                return;
            }
            
            // Display recent transactions
            const recentTransactions = transactions.slice(-5).reverse();
            transactionsList.innerHTML = recentTransactions.map(tx => `
                <div class="transaction-item">
                    <div class="transaction-type">${tx.type}</div>
                    <div class="transaction-hash">${tx.hash.slice(0, 10)}...${tx.hash.slice(-8)}</div>
                    <div class="transaction-time">${new Date(tx.timestamp).toLocaleString()}</div>
                </div>
            `).join('');
            
        } catch (error) {
            console.error('Failed to load transactions:', error);
        }
    }

    // Add transaction to history
    addTransactionToHistory(txHash, type, amount) {
        try {
            const transactions = JSON.parse(localStorage.getItem('bitcoinTransactions') || '[]');
            transactions.push({
                hash: txHash,
                type: type,
                amount: amount,
                timestamp: new Date().toISOString()
            });
            
            // Keep only last 50 transactions
            if (transactions.length > 50) {
                transactions.splice(0, transactions.length - 50);
            }
            
            localStorage.setItem('bitcoinTransactions', JSON.stringify(transactions));
        } catch (error) {
            console.error('Failed to save transaction:', error);
        }
    }

    // Show wallet connected UI
    showWalletConnected() {
        const connectSection = document.getElementById('connectSection');
        const activationSection = document.getElementById('activationSection');
        const walletInfo = document.getElementById('walletInfo');
        const walletAddress = document.getElementById('walletAddress');
        
        if (connectSection) connectSection.classList.add('hidden');
        if (activationSection) activationSection.classList.remove('hidden');
        if (walletInfo) walletInfo.classList.remove('hidden');
        if (walletAddress) {
            walletAddress.textContent = this.walletAddress.slice(0, 6) + '...' + this.walletAddress.slice(-4);
        }
    }

    // Disconnect wallet
    disconnectWallet() {
        this.isConnected = false;
        this.walletAddress = null;
        
        const connectSection = document.getElementById('connectSection');
        const activationSection = document.getElementById('activationSection');
        const walletInfo = document.getElementById('walletInfo');
        
        if (connectSection) connectSection.classList.remove('hidden');
        if (activationSection) activationSection.classList.add('hidden');
        if (walletInfo) walletInfo.classList.add('hidden');
    }

    // Refresh all stats
    async refreshStats() {
        if (this.isConnected) {
            await this.loadUserStats();
            await this.loadGlobalStats();
            await this.loadTransactions();
        }
    }

    // UI Helper Functions
    showLoading(sectionId, message) {
        const section = document.getElementById(sectionId);
        if (section) {
            const originalContent = section.innerHTML;
            section.innerHTML = `<div class="loading">${message}</div>`;
            section.dataset.originalContent = originalContent;
        }
    }

    hideLoading(sectionId) {
        const section = document.getElementById(sectionId);
        if (section && section.dataset.originalContent) {
            section.innerHTML = section.dataset.originalContent;
            delete section.dataset.originalContent;
        }
    }

    showActivationFeedback(message, type) {
        const feedback = document.getElementById('activationFeedback');
        if (feedback) {
            feedback.textContent = message;
            feedback.className = `activation-feedback ${type}`;
            feedback.classList.remove('hidden');
            
            if (type === 'success') {
                setTimeout(() => {
                    feedback.classList.add('hidden');
                }, 5000);
            }
        }
    }

    showError(message) {
        const errorMessage = document.getElementById('errorMessage');
        const errorModal = document.getElementById('errorModal');
        
        if (errorMessage) errorMessage.textContent = message;
        if (errorModal) errorModal.classList.remove('hidden');
        
        // Auto-hide after 5 seconds
        setTimeout(() => {
            if (errorModal) errorModal.classList.add('hidden');
        }, 5000);
    }

    playSound(soundId) {
        const sound = document.getElementById(soundId);
        if (sound) {
            sound.currentTime = 0;
            sound.play().catch(e => console.log('Sound play failed:', e));
        }
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.bitcoinManager = new BitcoinActivationManager();
});
