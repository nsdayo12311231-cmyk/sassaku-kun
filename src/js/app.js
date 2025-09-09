// メインアプリケーションクラス
class App {
    constructor() {
        this.api = new API();
        this.ui = new UI();
        this.currentFile = null;
        this.isProcessing = false;
        
        this.init();
    }

    /**
     * アプリケーション初期化
     */
    init() {
        this.setupEventListeners();
        this.checkServerHealth();
        this.ui.showUploadSection();
        
        console.log('添削くんが起動しました（みずしまださん連携準備済み）');
    }

    /**
     * イベントリスナー設定
     */
    setupEventListeners() {
        // DOM要素取得
        const uploadArea = document.getElementById('upload-area');
        const fileInput = document.getElementById('file-input');
        const fileBtn = document.getElementById('file-btn');
        const retryBtn = document.getElementById('retry-btn');
        const errorRetryBtn = document.getElementById('error-retry-btn');

        // ファイル選択ボタン
        fileBtn?.addEventListener('click', () => {
            if (!this.isProcessing) {
                fileInput.click();
            }
        });

        // ファイル選択（input要素）
        fileInput?.addEventListener('change', (e) => {
            if (e.target.files && e.target.files[0]) {
                this.handleFileSelect(e.target.files[0]);
            }
        });

        // アップロードエリアクリック
        uploadArea?.addEventListener('click', () => {
            if (!this.isProcessing) {
                fileInput.click();
            }
        });

        // ドラッグ&ドロップ機能
        uploadArea?.addEventListener('dragover', (e) => {
            e.preventDefault();
            if (!this.isProcessing) {
                uploadArea.classList.add('dragover');
            }
        });

        uploadArea?.addEventListener('dragleave', (e) => {
            e.preventDefault();
            uploadArea.classList.remove('dragover');
        });

        uploadArea?.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadArea.classList.remove('dragover');
            
            if (!this.isProcessing && e.dataTransfer.files && e.dataTransfer.files[0]) {
                this.handleFileSelect(e.dataTransfer.files[0]);
            }
        });

        // リトライボタン
        retryBtn?.addEventListener('click', () => {
            this.resetApp();
        });

        errorRetryBtn?.addEventListener('click', () => {
            this.resetApp();
        });

        // キーボードショートカット（ESCキーでリセット）
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && !this.isProcessing) {
                this.resetApp();
            }
        });

        // ページ離脱時の確認（処理中の場合）
        window.addEventListener('beforeunload', (e) => {
            if (this.isProcessing) {
                e.preventDefault();
                e.returnValue = '画像解析処理中です。ページを離れますか？';
            }
        });
    }

    /**
     * ファイル選択処理
     * @param {File} file - 選択されたファイル
     */
    async handleFileSelect(file) {
        if (this.isProcessing) {
            this.ui.showTemporaryMessage('処理中です。しばらくお待ちください。', 'warning');
            return;
        }

        try {
            // ファイル検証
            if (!this.validateFile(file)) {
                return; // エラーメッセージは validateFile 内で表示
            }

            this.currentFile = file;
            this.ui.displayFileInfo(file);
            
            // 少し待ってから解析開始（UX向上）
            setTimeout(() => {
                this.analyzeImage();
            }, 1000);
            
        } catch (error) {
            console.error('File selection error:', error);
            this.ui.showErrorSection('ファイル選択中にエラーが発生しました。');
        }
    }

    /**
     * ファイル検証
     * @param {File} file - 検証するファイル
     * @returns {boolean} 有効かどうか
     */
    validateFile(file) {
        // ファイル存在確認
        if (!file) {
            this.ui.showErrorSection('ファイルが選択されていません。');
            return false;
        }

        // ファイル形式チェック
        const allowedTypes = [
            'image/jpeg',
            'image/jpg', 
            'image/png', 
            'image/webp'
        ];
        
        if (!allowedTypes.includes(file.type.toLowerCase())) {
            this.ui.showErrorSection(`対応していないファイル形式です。\\n対応形式: JPEG, PNG, WebP\\n選択されたファイル: ${file.type || '不明'}`);
            return false;
        }

        // ファイルサイズチェック（10MB制限）
        const maxSize = 10 * 1024 * 1024; // 10MB
        if (file.size > maxSize) {
            this.ui.showErrorSection(`ファイルサイズが大きすぎます。\\n制限: 10MB以下\\nファイルサイズ: ${this.ui.formatFileSize(file.size)}`);
            return false;
        }

        // 最小サイズチェック（100x100px相当、約5KB）
        const minSize = 5 * 1024; // 5KB
        if (file.size < minSize) {
            this.ui.showErrorSection('ファイルサイズが小さすぎます。正常な画像ファイルを選択してください。');
            return false;
        }

        return true;
    }

    /**
     * 画像解析処理（みずしまださん連携）
     */
    async analyzeImage() {
        if (!this.currentFile || this.isProcessing) return;

        this.isProcessing = true;

        try {
            // ローディング画面表示
            this.ui.showLoadingSection();
            
            // みずしまださんに解析依頼
            this.api.log('Sending image to みずしまださん...', {
                fileName: this.currentFile.name,
                fileSize: this.currentFile.size,
                fileType: this.currentFile.type
            });

            const result = await this.api.analyzeImage(this.currentFile);
            
            this.api.log('Received result from みずしまださん:', result);
            
            // 最低2秒はローディング表示（UX向上）
            const minLoadingTime = 2000;
            const loadingStartTime = Date.now();
            const elapsedTime = Date.now() - loadingStartTime;
            const remainingTime = Math.max(0, minLoadingTime - elapsedTime);
            
            setTimeout(() => {
                this.ui.showResultSection(result);
                this.ui.showSuccessMessage('解析が完了しました！');
            }, remainingTime);
            
        } catch (error) {
            console.error('Analysis error:', error);
            
            // エラーの種類に応じて異なる対処
            if (error.message.includes('接続できません')) {
                // みずしまださんへの接続エラー
                this.handleConnectionError(error);
            } else {
                // その他のエラー
                this.ui.showErrorSection(error.message);
            }
        } finally {
            this.isProcessing = false;
        }
    }

    /**
     * 接続エラー時の処理
     * @param {Error} error - エラーオブジェクト
     */
    handleConnectionError(error) {
        const isLocalhost = window.location.hostname === 'localhost';
        
        if (isLocalhost) {
            // ローカル開発環境：モックAPIに切り替え
            this.ui.showErrorSection(`みずしまださんに接続できません。\\n\\n開発中のため、モックAPIで動作確認できます。\\n別の画像を試すボタンでモックデモを体験してください。`);
        } else {
            // 本番環境：サーバーエラー
            this.ui.showErrorSection(`${error.message}\\n\\nしばらく待ってから再度お試しください。\\n問題が続く場合は管理者にお問い合わせください。`);
        }
    }

    /**
     * みずしまださんのヘルスチェック
     */
    async checkServerHealth() {
        try {
            const isHealthy = await this.api.checkHealth();
            
            if (isHealthy) {
                this.api.log('みずしまださん is healthy');
            } else {
                this.api.log('みずしまださん health check failed');
                
                if (window.location.hostname === 'localhost') {
                    console.warn('みずしまださんに接続できません。モックAPIが利用できます。');
                }
            }
        } catch (error) {
            this.api.log('Health check error:', error);
        }
    }

    /**
     * アプリケーションリセット
     */
    resetApp() {
        if (this.isProcessing) {
            const confirmReset = confirm('処理中です。リセットしますか？');
            if (!confirmReset) return;
        }

        // 状態リセット
        this.currentFile = null;
        this.isProcessing = false;
        
        // UI リセット
        this.ui.hideFileInfo();
        this.ui.stopLoadingAnimation();
        this.ui.showUploadSection();
        
        // ファイル入力リセット
        const fileInput = document.getElementById('file-input');
        if (fileInput) {
            fileInput.value = '';
        }
        
        this.api.log('App reset');
    }

    /**
     * デバッグ情報表示（開発用）
     */
    showDebugInfo() {
        if (window.location.hostname === 'localhost') {
            console.log('=== 添削くん Debug Info ===');
            console.log('Current file:', this.currentFile);
            console.log('Is processing:', this.isProcessing);
            console.log('API base URL:', this.api.baseURL);
            console.log('Current UI section:', this.ui.currentSection);
        }
    }
}

// グローバル関数（デバッグ用）
if (window.location.hostname === 'localhost') {
    window.debugApp = () => {
        if (window.appInstance) {
            window.appInstance.showDebugInfo();
        }
    };
}

// アプリケーション起動
document.addEventListener('DOMContentLoaded', () => {
    try {
        window.appInstance = new App();
        console.log('添削くんが正常に起動しました');
    } catch (error) {
        console.error('App initialization failed:', error);
        
        // フォールバック：基本的なエラー表示
        document.body.innerHTML = `
            <div style="text-align: center; padding: 50px; font-family: sans-serif;">
                <h2>🚧 起動エラー</h2>
                <p>添削くんの起動中にエラーが発生しました。</p>
                <p>ページを再読み込みしてください。</p>
                <button onclick="location.reload()">再読み込み</button>
            </div>
        `;
    }
});