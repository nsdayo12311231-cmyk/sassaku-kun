 // みずしまださん連携用APIクラス
  class API {
      constructor() {
          // 環境に応じてAPIのベースURLを設定
          this.baseURL = this.determineApiUrl();
          this.timeout = 30000; // 30秒
      }

      determineApiUrl() {
          const hostname = window.location.hostname;

          // 本番環境での実際のみずしまださんURL（修正済み）
          if (hostname === 'sassaku-kun.vercel.app' || hostname.includes('vercel.app')) {
              return 'https://mizushimada-san-api-47b58eac141e.herokuapp.com';
          }

          // ローカル開発環境
          if (hostname === 'localhost' || hostname === '127.0.0.1') {
              return 'http://localhost:8000';
          }

          // デフォルト（本番想定）修正済み
          return 'https://mizushimada-san-api-47b58eac141e.herokuapp.com';
      }

      /**
       * 画像解析API呼び出し（みずしまださん連携）
       * @param {File} file - アップロードする画像ファイル
       * @returns {Promise<Object>} 解析結果
       */
      async analyzeImage(file) {
          const formData = new FormData();
          formData.append('file', file);

          try {
              const controller = new AbortController();
              const timeoutId = setTimeout(() => controller.abort(), this.timeout);

              const response = await fetch(`${this.baseURL}/api/analyze`, {
                  method: 'POST',
                  body: formData,
                  signal: controller.signal,
                  // CORS対応のためヘッダーは最小限に
              });

              clearTimeout(timeoutId);

              if (!response.ok) {
                  throw new Error(`HTTP ${response.status}: ${response.statusText}`);
              }

              const data = await response.json();

              // みずしまださんからのレスポンス形式をチェック
              if (!this.validateResponse(data)) {
                  throw new Error('Invalid response format from server');
              }

              return data;
          } catch (error) {
              console.error('API Error:', error);
              throw this.handleError(error);
          }
      }

      /**
       * みずしまださんのヘルスチェック
       * @returns {Promise<boolean>} サーバーの状態
       */
      async checkHealth() {
          try {
              const response = await fetch(`${this.baseURL}/api/health`, {
                  method: 'GET',
                  timeout: 5000
              });

              if (!response.ok) return false;

              const data = await response.json();
              return data.status === 'healthy';
          } catch (error) {
              console.warn('Health check failed:', error);
              return false;
          }
      }

      /**
       * みずしまださんからのレスポンス形式を検証
       * @param {Object} data - レスポンスデータ
       * @returns {boolean} 有効かどうか
       */
      validateResponse(data) {
          // 必須フィールドの確認
          if (!data || typeof data !== 'object') return false;
          if (typeof data.success !== 'boolean') return false;

          if (data.success) {
              // 正常レスポンスの場合
              if (typeof data.score !== 'number') return false;
              if (!data.details || typeof data.details !== 'object') return false;
              if (!data.feedback || typeof data.feedback !== 'object') return false;

              // 詳細スコアの確認
              const requiredDetails = ['text', 'composition', 'color'];
              for (const key of requiredDetails) {
                  if (typeof data.details[key] !== 'number') return false;
              }
          } else {
              // エラーレスポンスの場合
              if (!data.error || !data.message) return false;
          }

          return true;
      }

      /**
       * エラーハンドリング（ユーザーフレンドリーなメッセージに変換）
       * @param {Error} error - 発生したエラー
       * @returns {Error} 処理されたエラー
       */
      handleError(error) {
          // ネットワークエラー
          if (error.name === 'TypeError' && error.message.includes('fetch')) {
              return new Error('みずしまださんに接続できません。ネットワーク接続を確認してください。');
          }

          // タイムアウト
          if (error.name === 'AbortError') {
              return new Error('処理がタイムアウトしました。画像サイズを小さくして再度お試しください。');
          }

          // HTTPエラー
          if (error.message.includes('413')) {
              return new Error('ファイルサイズが大きすぎます。10MB以下の画像をお選びください。');
          }

          if (error.message.includes('400')) {
              return new Error('対応していないファイル形式です。JPEG、PNG、WebPファイルをお選びください。');
          }

          if (error.message.includes('422')) {
              return new Error('画像ファイルが正しく送信されませんでした。再度お試しください。');
          }

          if (error.message.includes('500')) {
              return new Error('みずしまださんで画像処理中にエラーが発生しました。しばらく待ってから再度お試しください。');
          }

          // その他のエラー
          return new Error('予期しないエラーが発生しました。再度お試しください。');
      }

      /**
       * 開発用のログ出力
       * @param {string} message - ログメッセージ
       * @param {*} data - ログデータ
       */
      log(message, data = null) {
          if (window.location.hostname === 'localhost') {
              console.log(`[API] ${message}`, data);
          }
      }
  }
