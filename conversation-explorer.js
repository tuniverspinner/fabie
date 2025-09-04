// Conversation Explorer - Parse and display chat conversations from HTML

class ConversationExplorer {
    constructor() {
        this.htmlInput = document.getElementById('htmlInput');
        this.parseBtn = document.getElementById('parseBtn');
        this.clearBtn = document.getElementById('clearBtn');
        this.sampleBtn = document.getElementById('sampleBtn');
        this.conversationContainer = document.getElementById('conversationContainer');

        this.init();
    }

    init() {
        this.parseBtn.addEventListener('click', () => this.parseAndDisplay());
        this.clearBtn.addEventListener('click', () => this.clearAll());
        this.sampleBtn.addEventListener('click', () => this.loadSample());

        // Auto-parse on paste (with debounce)
        let timeout;
        this.htmlInput.addEventListener('input', () => {
            clearTimeout(timeout);
            timeout = setTimeout(() => {
                if (this.htmlInput.value.trim()) {
                    this.parseAndDisplay();
                }
            }, 1000);
        });
    }

    parseAndDisplay() {
        const html = this.htmlInput.value.trim();
        if (!html) {
            this.showMessage('Please paste some HTML to parse');
            return;
        }

        try {
            this.showLoading(true);
            const messages = this.parseConversation(html);
            this.renderConversation(messages);
            this.showLoading(false);
        } catch (error) {
            console.error('Parse error:', error);
            this.showMessage('Error parsing HTML: ' + error.message);
            this.showLoading(false);
        }
    }

    parseConversation(html) {
        const parser = new DOMParser();
        const doc = parser.parseFromString(html, 'text/html');

        const messages = [];

        // Find all message containers
        const messageContainers = doc.querySelectorAll('[data-test-render-count]');

        messageContainers.forEach((container, index) => {
            const renderCount = container.getAttribute('data-test-render-count');

            // Check if it's a user message or assistant message
            const userMessage = container.querySelector('[data-testid="user-message"]');
            const claudeResponse = container.querySelector('.font-claude-response');

            if (userMessage) {
                // User message
                const avatar = container.querySelector('.rounded-full');
                const avatarText = avatar ? avatar.textContent.trim() : 'U';

                messages.push({
                    type: 'user',
                    avatar: avatarText,
                    content: userMessage.innerHTML,
                    renderCount: renderCount,
                    index: index
                });
            } else if (claudeResponse) {
                // Assistant message
                const actionBar = container.querySelector('.absolute.bottom-0.right-2');
                const actionBarHTML = actionBar ? actionBar.outerHTML : '';

                messages.push({
                    type: 'assistant',
                    content: claudeResponse.innerHTML,
                    actionBar: actionBarHTML,
                    renderCount: renderCount,
                    index: index
                });
            }
        });

        return messages;
    }

    renderConversation(messages) {
        if (messages.length === 0) {
            this.showMessage('No conversation messages found in the HTML');
            return;
        }

        const conversationHTML = `
            <div class="flex-1">
                ${messages.map(message => this.renderMessage(message)).join('')}
            </div>
        `;

        this.conversationContainer.innerHTML = conversationHTML;

        // Add event listeners for interactive elements
        this.addInteractiveFeatures();
    }

    renderMessage(message) {
        if (message.type === 'user') {
            return `
                <div class="mb-1 mt-1">
                    <div class="group relative inline-flex gap-2 bg-bg-300 rounded-xl pl-2.5 py-2.5 break-words text-text-100 transition-all max-w-[75ch] flex-col pr-6" style="opacity: 1; transform: none;">
                        <div class="flex flex-row gap-2">
                            <div class="shrink-0">
                                <div class="flex shrink-0 items-center justify-center rounded-full font-bold select-none h-7 w-7 text-[12px] bg-text-200 text-bg-100">${message.avatar}</div>
                            </div>
                            <div data-testid="user-message" class="font-user-message grid grid-cols-1 gap-2 py-0.5 text-[0.9375rem] leading-6 tracking-tight">
                                ${message.content}
                            </div>
                        </div>
                        <div class="absolute bottom-0 right-2 pointer-events-none" style="transform: none;">
                            <div class="rounded-lg transition min-w-max pointer-events-auto translate-y-4 bg-bg-100/80 backdrop-blur-sm translate-x-1 group-hover:translate-x-0.5 border-0.5 border-border-300 p-0.5 shadow-sm opacity-0 group-hover:opacity-100">
                                <div class="text-text-300 flex items-stretch justify-between">
                                    <button class="inline-flex items-center justify-center relative shrink-0 can-focus select-none disabled:pointer-events-none disabled:opacity-50 disabled:shadow-none disabled:drop-shadow-none text-text-300 border-transparent transition font-ui tracking-tight duration-300 ease-[cubic-bezier(0.165,0.85,0.45,1)] hover:bg-bg-300 aria-checked:bg-bg-400 aria-expanded:bg-bg-400 hover:text-text-100 aria-pressed:text-text-100 aria-checked:text-text-100 aria-expanded:text-text-100 h-8 rounded-md px-3 min-w-[4rem] active:scale-[0.985] whitespace-nowrap !text-xs !font-base !px-2 !h-7 !min-w-0" type="button">Edit</button>
                                    <div class="flex items-center"></div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        } else if (message.type === 'assistant') {
            return `
                <div data-test-render-count="${message.renderCount}">
                    <div style="height: auto; opacity: 1; transform: none;">
                        <div data-is-streaming="false" class="group relative -tracking-[0.015em] pb-8" style="opacity: 1; transform: none;">
                            <div class="font-claude-response relative leading-[1.65rem] [&_pre>div]:bg-bg-000/50 [&_pre>div]:border-0.5 [&_pre>div]:border-border-400 [&_pre>div]:border-0.5 [&_pre>div]:border-border-400 [&_.ignore-pre-bg>div]:bg-transparent [&_.standard-markdown_:is(p,blockquote,h1,h2,h3,h4,h5,h6)]:pl-2 [&_.standard-markdown_:is(p,blockquote,ul,ol,h1,h2,h3,h4,h5,h6)]:pr-8 [&_.progressive-markdown_:is(p,blockquote,h1,h2,h3,h4,h5,h6)]:pl-2 [&_.progressive-markdown_:is(p,blockquote,ul,ol,h1,h2,h3,h4,h5,h6)]:pr-8">
                                <div>
                                    <div class="grid-cols-1 grid gap-2.5 [&_>_*]:min-w-0 standard-markdown">
                                        ${message.content}
                                    </div>
                                </div>
                            </div>
                            ${message.actionBar || this.generateDefaultActionBar()}
                        </div>
                    </div>
                </div>
            `;
        }

        return '';
    }

    generateDefaultActionBar() {
        return `
            <div class="absolute bottom-0 right-2 pointer-events-none" style="transform: none;">
                <div class="rounded-lg transition min-w-max pointer-events-auto translate-x-2 opacity-0 group-hover:opacity-100">
                    <div class="text-text-300 flex items-stretch justify-between">
                        <div class="w-fit" data-state="closed">
                            <button class="inline-flex items-center justify-center relative shrink-0 can-focus select-none disabled:pointer-events-none disabled:opacity-50 disabled:shadow-none disabled:drop-shadow-none text-text-300 border-transparent transition font-ui tracking-tight duration-300 ease-[cubic-bezier(0.165,0.85,0.45,1)] hover:bg-bg-300 aria-checked:bg-bg-400 aria-expanded:bg-bg-400 hover:text-text-100 aria-pressed:text-text-100 aria-checked:text-text-100 aria-expanded:text-text-100 h-8 w-8 rounded-md active:scale-95 copy-btn" type="button" data-testid="action-bar-copy">
                                <div class="relative">
                                    <div class="flex items-center justify-center transition-all opacity-100 scale-100" style="width: 20px; height: 20px;">
                                        <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" xmlns="http://www.w3.org/2000/svg" class="shrink-0 transition-all opacity-100 scale-100" aria-hidden="true">
                                            <path d="M10 1.5C11.1097 1.5 12.0758 2.10424 12.5947 3H14.5C15.3284 3 16 3.67157 16 4.5V16.5C16 17.3284 15.3284 18 14.5 18H5.5C4.67157 18 4 17.3284 4 16.5V4.5C4 3.67157 4.67157 3 5.5 3H7.40527C7.92423 2.10424 8.89028 1.5 10 1.5ZM5.5 4C5.22386 4 5 4.22386 5 4.5V16.5C5 16.7761 5.22386 17 5.5 17H14.5C14.7761 17 15 16.7761 15 16.5V4.5C15 4.22386 14.7761 4 14.5 4H12.958C12.9853 4.16263 13 4.32961 13 4.5V5.5C13 5.77614 12.7761 6 12.5 6H7.5C7.22386 6 7 5.77614 7 5.5V4.5C7 4.32961 7.0147 4.16263 7.04199 4H5.5ZM12.54 13.3037C12.6486 13.05 12.9425 12.9317 13.1963 13.04C13.45 13.1486 13.5683 13.4425 13.46 13.6963C13.1651 14.3853 12.589 15 11.7998 15C11.3132 14.9999 10.908 14.7663 10.5996 14.4258C10.2913 14.7661 9.88667 14.9999 9.40039 15C8.91365 15 8.50769 14.7665 8.19922 14.4258C7.89083 14.7661 7.48636 15 7 15C6.72386 15 6.5 14.7761 6.5 14.5C6.5 14.2239 6.72386 14 7 14C7.21245 14 7.51918 13.8199 7.74023 13.3037L7.77441 13.2373C7.86451 13.0913 8.02513 13 8.2002 13C8.40022 13.0001 8.58145 13.1198 8.66016 13.3037C8.88121 13.8198 9.18796 14 9.40039 14C9.61284 13.9998 9.9197 13.8197 10.1406 13.3037L10.1748 13.2373C10.2649 13.0915 10.4248 13.0001 10.5996 13C10.7997 13 10.9808 13.1198 11.0596 13.3037C11.2806 13.8198 11.5874 13.9999 11.7998 14C12.0122 14 12.319 13.8198 12.54 13.3037ZM12.54 9.30371C12.6486 9.05001 12.9425 8.93174 13.1963 9.04004C13.45 9.14863 13.5683 9.44253 13.46 9.69629C13.1651 10.3853 12.589 11 11.7998 11C11.3132 10.9999 10.908 10.7663 10.5996 10.4258C10.2913 10.7661 9.88667 10.9999 9.40039 11C8.91365 11 8.50769 10.7665 8.19922 10.4258C7.89083 10.7661 7.48636 11 7 11C6.72386 11 6.5 10.7761 6.5 10.5C6.5 10.2239 6.72386 10 7 10C7.21245 10 7.51918 9.8199 7.74023 9.30371L7.77441 9.2373C7.86451 9.09126 8.02513 9 8.2002 9C8.40022 9.00008 8.58145 9.11981 8.66016 9.30371C8.88121 9.8198 9.18796 10 9.40039 10C9.61284 9.99978 9.9197 9.81969 10.1406 9.30371L10.1748 9.2373C10.2649 9.09147 10.4248 9.00014 10.5996 9C10.7997 9 10.9808 9.11975 11.0596 9.30371C11.2806 9.8198 11.5874 9.99989 11.7998 10C12.0122 10 12.319 9.81985 12.54 9.30371ZM10 2.5C8.89543 2.5 8 3.39543 8 4.5V5H12V4.5C12 3.39543 11.1046 2.5 10 2.5Z"></path>
                                        </svg>
                                    </div>
                                    <div class="flex items-center justify-center absolute top-0 left-0 transition-all opacity-0 scale-50" style="width: 20px; height: 20px;">
                                        <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" xmlns="http://www.w3.org/2000/svg" class="shrink-0 absolute top-0 left-0 transition-all opacity-0 scale-50" aria-hidden="true">
                                            <path d="M15.1883 5.10908C15.3699 4.96398 15.6346 4.96153 15.8202 5.11592C16.0056 5.27067 16.0504 5.53125 15.9403 5.73605L15.8836 5.82003L8.38354 14.8202C8.29361 14.9279 8.16242 14.9925 8.02221 14.9989C7.88203 15.0051 7.74545 14.9526 7.64622 14.8534L4.14617 11.3533L4.08172 11.2752C3.95384 11.0811 3.97542 10.817 4.14617 10.6463C4.31693 10.4755 4.58105 10.4539 4.77509 10.5818L4.85321 10.6463L7.96556 13.7586L15.1161 5.1794L15.1883 5.10908Z"></path>
                                        </svg>
                                    </div>
                                </div>
                            </button>
                        </div>
                        <div class="w-fit" data-state="closed">
                            <button class="inline-flex items-center justify-center relative shrink-0 can-focus select-none disabled:pointer-events-none disabled:opacity-50 disabled:shadow-none disabled:drop-shadow-none text-text-300 border-transparent transition font-ui tracking-tight duration-300 ease-[cubic-bezier(0.165,0.85,0.45,1)] hover:bg-bg-300 aria-checked:bg-bg-400 aria-expanded:bg-bg-400 hover:text-text-100 aria-pressed:text-text-100 aria-checked:text-text-100 aria-expanded:text-text-100 h-8 w-8 rounded-md active:scale-95 like-btn" type="button">
                                <div class="flex items-center justify-center" style="width: 16px; height: 16px;">
                                    <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" xmlns="http://www.w3.org/2000/svg" class="shrink-0" aria-hidden="true">
                                        <path d="M9.56055 2C11.1381 2.00009 12.3211 3.44332 12.0117 4.99023L11.6094 7H13.8438C15.5431 7 16.836 8.52594 16.5566 10.2021L15.876 14.2842C15.6148 15.8513 14.2586 17 12.6699 17H4.5C3.67157 17 3 16.3284 3 15.5V9.23828C3.00013 8.57996 3.4294 7.99838 4.05859 7.80469L5.19824 7.4541L5.33789 7.40723C6.02983 7.15302 6.59327 6.63008 6.89746 5.9541L8.41113 2.58984L8.48047 2.46094C8.66235 2.17643 8.97898 2.00002 9.32324 2H9.56055ZM7.80957 6.36523C7.39486 7.2867 6.62674 7.99897 5.68359 8.3457L5.49219 8.41016L4.35254 8.76074C4.14305 8.82539 4.00013 9.01904 4 9.23828V15.5C4 15.7761 4.22386 16 4.5 16H12.6699C13.7697 16 14.7087 15.2049 14.8896 14.1201L15.5703 10.0381C15.7481 8.97141 14.9251 8 13.8438 8H11C10.8503 8 10.7083 7.9331 10.6133 7.81738C10.5184 7.70164 10.4805 7.54912 10.5098 7.40234L11.0312 4.79395C11.2167 3.86589 10.507 3.00009 9.56055 3H9.32324L7.80957 6.36523Z"></path>
                                    </svg>
                                </div>
                            </button>
                        </div>
                        <div class="w-fit" data-state="closed">
                            <button class="inline-flex items-center justify-center relative shrink-0 can-focus select-none disabled:pointer-events-none disabled:opacity-50 disabled:shadow-none disabled:drop-shadow-none text-text-300 border-transparent transition font-ui tracking-tight duration-300 ease-[cubic-bezier(0.165,0.85,0.45,1)] hover:bg-bg-300 aria-checked:bg-bg-400 aria-expanded:bg-bg-400 hover:text-text-100 aria-pressed:text-text-100 aria-checked:text-text-100 aria-expanded:text-text-100 h-8 w-8 rounded-md active:scale-95 dislike-btn" type="button">
                                <div class="flex items-center justify-center" style="width: 16px; height: 16px;">
                                    <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" xmlns="http://www.w3.org/2000/svg" class="shrink-0" aria-hidden="true">
                                        <path d="M12.6699 3C14.2586 3 15.6148 4.14871 15.876 5.71582L16.5566 9.79785C16.836 11.4741 15.5431 13 13.8438 13H11.6094L12.0117 15.0098C12.3211 16.5567 11.1381 17.9999 9.56055 18H9.32324C8.97898 18 8.66235 17.8236 8.48047 17.5391L8.41113 17.4102L6.89746 14.0459C6.59327 13.3699 6.02983 12.847 5.33789 12.5928L5.19824 12.5459L4.05859 12.1953C3.4294 12.0016 3.00013 11.42 3 10.7617V4.5C3 3.67157 3.67157 3 4.5 3H12.6699ZM4.5 4C4.22386 4 4 4.22386 4 4.5V10.7617C4.00013 10.981 4.14305 11.1746 4.35254 11.2393L5.49219 11.5898L5.68359 11.6543C6.62674 12.001 7.39486 12.7133 7.80957 13.6348L9.32324 17H9.56055C10.507 16.9999 11.2167 16.1341 11.0312 15.2061L10.5098 12.5977C10.4805 12.4509 10.5184 12.2984 10.6133 12.1826C10.7083 12.0669 10.8503 12 11 12H13.8438C14.9251 12 15.7481 11.0286 15.5703 9.96191L14.8896 5.87988C14.7087 4.79508 13.7697 4 12.6699 4H4.5Z"></path>
                                    </svg>
                                </div>
                            </button>
                        </div>
                        <div class="flex items-center">
                            <button class="inline-flex items-center justify-center relative shrink-0 can-focus select-none disabled:pointer-events-none disabled:opacity-50 disabled:shadow-none disabled:drop-shadow-none text-text-300 border-transparent transition font-ui tracking-tight duration-300 ease-[cubic-bezier(0.165,0.85,0.45,1)] hover:bg-bg-300 aria-checked:bg-bg-400 aria-expanded:bg-bg-400 hover:text-text-100 aria-pressed:text-text-100 aria-checked:text-text-100 aria-expanded:text-text-100 h-8 rounded-md px-3 min-w-[4rem] active:scale-[0.985] whitespace-nowrap !text-xs pl-2.5 pr-2 gap-1 !font-base select-none !pl-2 !pr-1 retry-btn" type="button" id="radix-_r_56_" aria-haspopup="menu" aria-expanded="false" data-state="closed">Retry<div class="flex items-center justify-center text-text-500" style="width: 20px; height: 20px;"><svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" xmlns="http://www.w3.org/2000/svg" class="shrink-0 text-text-500" aria-hidden="true"><path d="M14.128 7.16482C14.3126 6.95983 14.6298 6.94336 14.835 7.12771C15.0402 7.31242 15.0567 7.62952 14.8721 7.83477L10.372 12.835L10.2939 12.9053C10.2093 12.9667 10.1063 13 9.99995 13C9.85833 12.9999 9.72264 12.9402 9.62788 12.835L5.12778 7.83477L5.0682 7.75273C4.95072 7.55225 4.98544 7.28926 5.16489 7.12771C5.34445 6.96617 5.60969 6.95939 5.79674 7.09744L5.87193 7.16482L9.99995 11.7519L14.128 7.16482Z"></path></svg></div></button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    addInteractiveFeatures() {
        // Copy buttons
        document.querySelectorAll('.copy-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const messageContent = e.target.closest('.group').querySelector('.font-claude-response');
                if (messageContent) {
                    this.copyToClipboard(messageContent.textContent);
                    this.showToast('Copied to clipboard!');
                }
            });
        });

        // Like buttons
        document.querySelectorAll('.like-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                this.showToast('Liked! 👍');
            });
        });

        // Dislike buttons
        document.querySelectorAll('.dislike-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                this.showToast('Disliked 👎');
            });
        });

        // Retry buttons
        document.querySelectorAll('.retry-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                this.showToast('Retry clicked');
            });
        });
    }

    copyToClipboard(text) {
        navigator.clipboard.writeText(text).catch(err => {
            console.error('Failed to copy: ', err);
            // Fallback for older browsers
            const textArea = document.createElement('textarea');
            textArea.value = text;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
        });
    }

    showToast(message) {
        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.textContent = message;
        toast.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #10b981;
            color: white;
            padding: 12px 24px;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
            z-index: 1000;
            font-weight: 500;
            animation: slideIn 0.3s ease-out;
        `;

        document.body.appendChild(toast);

        setTimeout(() => {
            toast.style.animation = 'slideOut 0.3s ease-out';
            setTimeout(() => {
                document.body.removeChild(toast);
            }, 300);
        }, 3000);
    }

    clearAll() {
        this.htmlInput.value = '';
        this.conversationContainer.innerHTML = '<p style="text-align: center; color: #6b7280; padding: 40px;">Conversation will appear here after parsing HTML</p>';
    }

    loadSample() {
        // Provide sample HTML content directly (avoids CORS issues)
        const sampleHTML = `<div class="flex-1 flex flex-col gap-3 px-4 max-w-3xl mx-auto w-full pt-1">
<div data-test-render-count="2">
<div class="mb-1 mt-1">
<div class="group relative inline-flex gap-2 bg-bg-300 rounded-xl pl-2.5 py-2.5 break-words text-text-100 transition-all max-w-[75ch] flex-col pr-6" style="opacity: 1; transform: none;">
<div class="flex flex-row gap-2">
<div class="shrink-0">
<div class="flex shrink-0 items-center justify-center rounded-full font-bold select-none h-7 w-7 text-[12px] bg-text-200 text-bg-100">T</div>
</div>
<div data-testid="user-message" class="font-user-message grid grid-cols-1 gap-2 py-0.5 text-[0.9375rem] leading-6 tracking-tight">
<p class="whitespace-pre-wrap break-words">You are myarketer bro. We do more of what works and less of what doesn't.</p>
</div>
</div>
</div>
</div>
</div>
<div data-test-render-count="2">
<div style="height: auto; opacity: 1; transform: none;">
<div data-is-streaming="false" class="group relative -tracking-[0.015em] pb-8" style="opacity: 1; transform: none;">
<div class="font-claude-response relative leading-[1.65rem] [&_pre>div]:bg-bg-000/50 [&_pre>div]:border-0.5 [&_pre>div]:border-border-400 [&_.ignore-pre-bg>div]:bg-transparent [&_.standard-markdown_:is(p,blockquote,h1,h2,h3,h4,h5,h6)]:pl-2 [&_.standard-markdown_:is(p,blockquote,ul,ol,h1,h2,h3,h4,h5,h6)]:pr-8 [&_.progressive-markdown_:is(p,blockquote,h1,h2,h3,h4,h5,h6)]:pl-2 [&_.progressive-markdown_:is(p,blockquote,ul,ol,h1,h2,h3,h4,h5,h6)]:pr-8">
<div>
<div class="grid-cols-1 grid gap-2.5 [&_>_*]:min-w-0 standard-markdown">
<p class="whitespace-normal break-words">Alright, let's get you out of that rut and land some automation clients! Here's your September action plan:</p>
<h2 class="text-xl font-bold text-text-100 mt-1 -mb-0.5">Action 1: Cold Outreach with Value-First Approach</h2>
<p class="whitespace-normal break-words"><strong>What to do right now:</strong> Make a list of 20 local businesses that are clearly drowning in manual processes.</p>
<p class="whitespace-normal break-words"><strong>The phone script:</strong> "Hi [Name], I noticed you're posting job openings for admin work. What if I could show you how to automate 80% of that work instead?"</p>
</div>
</div>
</div>
</div>
</div>
</div>`;

        this.htmlInput.value = sampleHTML;
        this.parseAndDisplay();
        this.showToast('Sample conversation loaded!');
    }

    showLoading(loading) {
        if (loading) {
            this.parseBtn.innerHTML = '<span class="spinner"></span> Parsing...';
            this.parseBtn.classList.add('loading');
        } else {
            this.parseBtn.innerHTML = 'Parse & Display';
            this.parseBtn.classList.remove('loading');
        }
    }

    showMessage(message) {
        this.conversationContainer.innerHTML = `
            <div style="text-align: center; color: #6b7280; padding: 40px;">
                <p>${message}</p>
            </div>
        `;
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new ConversationExplorer();
});
