// モックAPI（テスト・デモ用）
class MockAPI {
    constructor() {
        this.delay = 3000; // 3秒の遅延でリアルなテスト
        this.responses = this.generateSampleResponses();
        console.log('MockAPI initialized - みずしまださんの代替動作中');
    }

    /**
     * サンプルレスポンスデータ生成
     */
    generateSampleResponses() {
        return [
            {
                success: true,
                score: 68,
                details: {
                    text: 45,
                    composition: 78,
                    color: 72
                },
                feedback: {
                    text: "タイトルが小さすぎます。15%拡大することをお勧めします。読みやすさが向上し、より多くの人に注目されるでしょう。",
                    composition: "構図バランスは良好です。キャラクターの配置が自然で、視線誘導も適切に行われています。",
                    color: "色彩バランスも適切です。明度のコントラストが効いており、魅力的な仕上がりになっています。"
                },
                processing_time: 2.8
            },
            {
                success: true,
                score: 82,
                details: {
                    text: 85,
                    composition: 88,
                    color: 75
                },
                feedback: {
                    text: "文字サイズは適切です。タイトルがしっかり読める大きさで配置されています。",
                    composition: "構図バランスが非常に良好です。三分割法が効果的に使われており、見る人の視線を自然に導いています。",
                    color: "色彩バランスは良好ですが、もう少しコントラストを強くするとより目を引く表紙になるでしょう。"
                },
                processing_time: 2.1
            },
            {
                success: true,
                score: 52,
                details: {
                    text: 35,
                    composition: 48,
                    color: 75
                },
                feedback: {
                    text: "タイトルが非常に小さく、背景に埋もれています。25%以上拡大し、縁取りの追加を検討してください。",
                    composition: "キャラクターの配置に改善の余地があります。中心に寄りすぎており、バランスが取れていません。",
                    color: "色彩は魅力的です。鮮やかな色使いで注目を集める効果があります。"
                },
                processing_time: 3.2
            },
            {
                success: true,
                score: 91,
                details: {
                    text: 88,
                    composition: 95,
                    color: 90
                },
                feedback: {
                    text: "文字サイズ・配置ともに優秀です。タイトルが非常に読みやすく、視認性も抜群です。",
                    composition: "構図が非常に優れています。プロレベルの配置バランスで、視覚的インパクトが強い作品です。",
                    color: "色彩設計が素晴らしいです。統一感がありながらも、メリハリの効いた配色になっています。"
                },
                processing_time: 1.9
            }
        ];
    }

    /**
     * 画像解析API（モック）
     * @param {File} file - アップロードされたファイル
     * @returns {Promise<Object>} 解析結果
     */
    async analyzeImage(file) {
        return new Promise((resolve, reject) => {
            // ファイルの基本チェック
            if (!file) {
                reject(new Error('ファイルが指定されていません'));
                return;
            }

            // リアルな処理時間をシミュレート
            const processingTime = this.delay + (Math.random() * 1000 - 500); // ±500ms のランダム
            
            setTimeout(() => {
                try {
                    // ファイル名やサイズに基づいてレスポンスを選択
                    const response = this.selectResponse(file);
                    
                    console.log('MockAPI: Generated response for', file.name, response);
                    resolve(response);
                    
                } catch (error) {
                    // 10%の確率でエラーをシミュレート
                    if (Math.random() < 0.1) {
                        reject(new Error('モック処理中にエラーが発生しました（テスト用エラー）'));
                    } else {
                        reject(error);
                    }
                }
            }, processingTime);
        });
    }

    /**
     * ファイルに応じたレスポンス選択
     * @param {File} file - ファイル
     * @returns {Object} 選択されたレスポンス
     */
    selectResponse(file) {
        // ファイル名に基づく選択（デモ用）
        const fileName = file.name.toLowerCase();
        
        if (fileName.includes('good') || fileName.includes('excellent')) {
            return this.responses[3]; // 高スコア
        } else if (fileName.includes('bad') || fileName.includes('poor')) {
            return this.responses[2]; // 低スコア
        } else if (fileName.includes('medium') || fileName.includes('average')) {
            return this.responses[1]; // 中程度
        }
        
        // ファイルサイズに基づく選択
        if (file.size > 2 * 1024 * 1024) { // 2MB以上
            return this.responses[1]; // 中〜高スコア
        } else if (file.size < 500 * 1024) { // 500KB未満
            return this.responses[2]; // 低〜中スコア
        }
        
        // デフォルト（ランダム）
        return this.responses[Math.floor(Math.random() * this.responses.length)];
    }

    /**
     * ヘルスチェックAPI（モック）
     * @returns {Promise<boolean>} 常にtrue
     */
    async checkHealth() {
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve(true);
            }, 100);
        });
    }

    /**
     * エラーハンドリング（実APIと同じ）
     * @param {Error} error - エラー
     * @returns {Error} 処理されたエラー
     */
    handleError(error) {
        return error;
    }

    /**
     * ログ出力
     * @param {string} message - メッセージ
     * @param {*} data - データ
     */
    log(message, data = null) {
        console.log(`[MockAPI] ${message}`, data);
    }
}

// 開発環境またはモックモード時に実APIをモックに置き換え
if (window.location.hostname === 'localhost' || window.location.search.includes('mock=true')) {
    // 元のAPIクラスを保存
    window.RealAPI = API;
    
    // モックAPIで置き換え
    window.API = MockAPI;
    
    console.log('🎭 モックモード有効: みずしまださんの代わりにモックAPIが動作します');
    
    // モック切り替え機能
    window.toggleMockMode = function() {
        const currentlyMock = window.API === MockAPI;
        if (currentlyMock) {
            window.API = window.RealAPI;
            console.log('🔄 実APIモードに切り替えました');
        } else {
            window.API = MockAPI;
            console.log('🎭 モックAPIモードに切り替えました');
        }
        
        // アプリを再起動
        if (window.appInstance) {
            window.location.reload();
        }
    };
}

// URLパラメータでモック有効化
const urlParams = new URLSearchParams(window.location.search);
if (urlParams.get('mock') === 'true') {
    window.API = MockAPI;
}

// デバッグ用の便利関数
if (window.location.hostname === 'localhost') {
    window.generateMockResponse = function(score) {
        const mockApi = new MockAPI();
        const customResponse = {
            success: true,
            score: score || Math.floor(Math.random() * 100),
            details: {
                text: Math.floor(Math.random() * 100),
                composition: Math.floor(Math.random() * 100),
                color: Math.floor(Math.random() * 100)
            },
            feedback: {
                text: "カスタムテストレスポンス",
                composition: "カスタムテストレスポンス", 
                color: "カスタムテストレスポンス"
            }
        };
        console.log('Generated custom mock response:', customResponse);
        return customResponse;
    };
}