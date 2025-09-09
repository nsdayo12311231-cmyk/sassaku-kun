// UI制御クラス
class UI {
    constructor() {
        this.sections = {
            upload: document.getElementById('upload-section'),
            loading: document.getElementById('loading-section'),
            result: document.getElementById('result-section'),
            error: document.getElementById('error-section')
        };
        
        this.currentSection = 'upload';
        this.progressInterval = null;
    }

    /**
     * 指定されたセクションを表示し、他を非表示にする
     * @param {string} sectionName - 表示するセクション名
     */
    showSection(sectionName) {
        // すべてのセクションを非表示
        Object.values(this.sections).forEach(section => {
            if (section) {
                section.style.display = 'none';
            }
        });
        
        // 指定されたセクションを表示
        if (this.sections[sectionName]) {
            this.sections[sectionName].style.display = 'block';
            this.currentSection = sectionName;
        }
        
        // アニメーション効果
        this.animateSection(this.sections[sectionName]);
    }

    /**
     * セクション表示時のアニメーション
     * @param {HTMLElement} section - アニメーションするセクション
     */
    animateSection(section) {
        if (section) {
            section.style.opacity = '0';
            section.style.transform = 'translateY(20px)';
            
            setTimeout(() => {
                section.style.transition = 'all 0.3s ease';
                section.style.opacity = '1';
                section.style.transform = 'translateY(0)';
            }, 50);
        }
    }

    /**
     * アップロード画面を表示
     */
    showUploadSection() {
        this.showSection('upload');
        this.hideFileInfo();
    }

    /**
     * ローディング画面を表示（プログレス付き）
     */
    showLoadingSection() {
        this.showSection('loading');
        this.startLoadingAnimation();
    }

    /**
     * ローディングアニメーション開始
     */
    startLoadingAnimation() {
        let progress = 0;
        const loadingText = document.querySelector('.loading-text');
        const messages = [
            '画像を解析中...',
            'みずしまださんが確認中...',
            'スコアを計算中...',
            'フィードバックを生成中...'
        ];
        let messageIndex = 0;
        
        this.progressInterval = setInterval(() => {
            progress += Math.random() * 15 + 5; // 5-20%ずつ進行
            
            if (progress > 100) progress = 100;
            
            // メッセージ切り替え
            if (progress > messageIndex * 25 && messageIndex < messages.length) {
                loadingText.textContent = messages[messageIndex];
                messageIndex++;
            }
            
            if (progress >= 100) {
                this.stopLoadingAnimation();
            }
        }, 500);
    }

    /**
     * ローディングアニメーション停止
     */
    stopLoadingAnimation() {
        if (this.progressInterval) {
            clearInterval(this.progressInterval);
            this.progressInterval = null;
        }
    }

    /**
     * 結果画面を表示
     * @param {Object} data - みずしまださんからの解析結果
     */
    showResultSection(data) {
        this.stopLoadingAnimation();
        this.showSection('result');
        this.displayResults(data);
    }

    /**
     * エラー画面を表示
     * @param {string} errorMessage - エラーメッセージ
     */
    showErrorSection(errorMessage) {
        this.stopLoadingAnimation();
        this.showSection('error');
        document.getElementById('error-message').textContent = errorMessage;
    }

    /**
     * 解析結果を表示
     * @param {Object} data - みずしまださんからの解析結果
     */
    displayResults(data) {
        try {
            // 総合スコア表示
            const totalScoreEl = document.getElementById('total-score');
            totalScoreEl.textContent = data.score;
            
            // スコアアニメーション
            this.animateScore(totalScoreEl, 0, data.score, 1000);
            
            // 項目別スコア表示
            this.displayItemScore('text', data.details.text);
            this.displayItemScore('composition', data.details.composition);
            this.displayItemScore('color', data.details.color);
            
            // フィードバック表示
            this.displayFeedback(data.feedback);
            
        } catch (error) {
            console.error('Error displaying results:', error);
            this.showErrorSection('結果の表示中にエラーが発生しました。');
        }
    }

    /**
     * スコアのアニメーション表示
     * @param {HTMLElement} element - スコア表示要素
     * @param {number} start - 開始値
     * @param {number} end - 終了値
     * @param {number} duration - アニメーション時間（ms）
     */
    animateScore(element, start, end, duration) {
        const startTime = Date.now();
        const difference = end - start;
        
        const step = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const current = Math.floor(start + (difference * progress));
            
            element.textContent = current;
            
            if (progress < 1) {
                requestAnimationFrame(step);
            }
        };
        
        requestAnimationFrame(step);
    }

    /**
     * 項目別スコア表示
     * @param {string} item - 項目名 (text, composition, color)
     * @param {number} score - スコア
     */
    displayItemScore(item, score) {
        const scoreElement = document.getElementById(`${item}-score`);
        const statusElement = document.getElementById(`${item}-status`);
        
        if (!scoreElement || !statusElement) return;
        
        scoreElement.textContent = `${score}点`;
        
        // スコアに応じてステータス表示
        let status, className;
        if (score >= 70) {
            status = '✅良好';
            className = 'status-good';
        } else if (score >= 50) {
            status = '⚠️普通';
            className = 'status-warning';
        } else {
            status = '❌要改善';
            className = 'status-error';
        }
        
        statusElement.textContent = status;
        statusElement.className = `item-status ${className}`;
        
        // スコアアニメーション
        this.animateScore(scoreElement, 0, score, 800);
    }

    /**
     * フィードバック表示
     * @param {Object} feedback - フィードバック内容
     */
    displayFeedback(feedback) {
        const container = document.getElementById('feedback-content');
        if (!container) return;
        
        container.innerHTML = '';
        
        Object.entries(feedback).forEach(([key, message], index) => {
            const feedbackItem = document.createElement('div');
            feedbackItem.className = 'feedback-item';
            feedbackItem.innerHTML = `
                <strong>${this.getItemName(key)}:</strong> ${message}
            `;
            
            // 順次表示アニメーション
            feedbackItem.style.opacity = '0';
            feedbackItem.style.transform = 'translateY(20px)';
            container.appendChild(feedbackItem);
            
            setTimeout(() => {
                feedbackItem.style.transition = 'all 0.3s ease';
                feedbackItem.style.opacity = '1';
                feedbackItem.style.transform = 'translateY(0)';
            }, index * 200);
        });
    }

    /**
     * 項目名の日本語変換
     * @param {string} key - 英語の項目名
     * @returns {string} 日本語の項目名
     */
    getItemName(key) {
        const names = {
            'text': '文字',
            'composition': '構図',
            'color': '色彩'
        };
        return names[key] || key;
    }

    /**
     * ファイル情報表示
     * @param {File} file - 選択されたファイル
     */
    displayFileInfo(file) {
        const fileInfo = document.getElementById('file-info');
        const fileName = document.getElementById('file-name');
        const fileSize = document.getElementById('file-size');
        
        if (!fileInfo || !fileName || !fileSize) return;
        
        fileName.textContent = `ファイル名: ${file.name}`;
        fileSize.textContent = `サイズ: ${this.formatFileSize(file.size)}`;
        fileInfo.style.display = 'block';
        
        // ファイル情報アニメーション
        fileInfo.style.opacity = '0';
        setTimeout(() => {
            fileInfo.style.transition = 'opacity 0.3s ease';
            fileInfo.style.opacity = '1';
        }, 100);
    }

    /**
     * ファイル情報非表示
     */
    hideFileInfo() {
        const fileInfo = document.getElementById('file-info');
        if (fileInfo) {
            fileInfo.style.display = 'none';
        }
    }

    /**
     * ファイルサイズフォーマット
     * @param {number} bytes - バイト数
     * @returns {string} フォーマットされたサイズ
     */
    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    /**
     * 成功メッセージの一時表示
     * @param {string} message - 表示するメッセージ
     */
    showSuccessMessage(message) {
        this.showTemporaryMessage(message, 'success');
    }

    /**
     * 一時メッセージ表示
     * @param {string} message - メッセージ
     * @param {string} type - メッセージタイプ (success, warning, error)
     */
    showTemporaryMessage(message, type = 'info') {
        const messageEl = document.createElement('div');
        messageEl.className = `temp-message temp-message-${type}`;
        messageEl.textContent = message;
        messageEl.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'success' ? '#4caf50' : type === 'error' ? '#f44336' : '#2196f3'};
            color: white;
            padding: 15px 20px;
            border-radius: 5px;
            z-index: 1000;
            opacity: 0;
            transform: translateX(100px);
            transition: all 0.3s ease;
        `;
        
        document.body.appendChild(messageEl);
        
        // アニメーションで表示
        setTimeout(() => {
            messageEl.style.opacity = '1';
            messageEl.style.transform = 'translateX(0)';
        }, 100);
        
        // 3秒後に削除
        setTimeout(() => {
            messageEl.style.opacity = '0';
            messageEl.style.transform = 'translateX(100px)';
            setTimeout(() => {
                document.body.removeChild(messageEl);
            }, 300);
        }, 3000);
    }
}