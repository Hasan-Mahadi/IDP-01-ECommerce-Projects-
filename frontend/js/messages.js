import Api from './api.js';

class Messages {
    constructor() {
        this.api = new Api();
        this.currentConversation = null;
        this.pollingInterval = null;
    }

    async loadMessages(filters = {}) {
        try {
            const queryString = this.buildQueryString(filters);
            const data = await this.api.get(`messages${queryString}`);
            return data.messages || [];
        } catch (error) {
            console.error('Error loading messages:', error);
            throw error;
        }
    }

    async loadConversations() {
        try {
            // This would typically come from a dedicated conversations endpoint
            // For now, we'll use the messages endpoint and group by conversation
            const messages = await this.loadMessages();
            const conversations = this.groupMessagesByConversation(messages);
            return conversations;
        } catch (error) {
            console.error('Error loading conversations:', error);
            return [];
        }
    }

    async sendMessage(messageData) {
        try {
            const data = await this.api.post('messages', messageData);
            return data;
        } catch (error) {
            console.error('Error sending message:', error);
            throw error;
        }
    }

    async markAsRead(messageId) {
        try {
            const data = await this.api.put(`messages/${messageId}/read`);
            return data;
        } catch (error) {
            console.error('Error marking message as read:', error);
            throw error;
        }
    }

    buildQueryString(filters = {}) {
        const params = new URLSearchParams();
        
        if (filters.orderId) {
            params.append('orderId', filters.orderId);
        }
        
        if (filters.conversationWith) {
            params.append('conversationWith', filters.conversationWith);
        }
        
        const queryString = params.toString();
        return queryString ? `?${queryString}` : '';
    }

    groupMessagesByConversation(messages) {
        const conversations = new Map();
        
        messages.forEach(message => {
            const otherUserId = message.FROM_USER_ID === this.getCurrentUserId() ? 
                message.TO_USER_ID : message.FROM_USER_ID;
            
            const key = otherUserId;
            
            if (!conversations.has(key)) {
                conversations.set(key, {
                    otherUserId: otherUserId,
                    otherUsername: message.FROM_USER_ID === this.getCurrentUserId() ? 
                        message.TO_USERNAME : message.FROM_USERNAME,
                    otherUserRole: message.FROM_USER_ID === this.getCurrentUserId() ? 
                        message.TO_ROLE : message.FROM_ROLE,
                    lastMessage: message.MESSAGE_BODY,
                    lastMessageTime: message.CREATED_AT,
                    unreadCount: 0,
                    orderId: message.ORDER_ID
                });
            }
            
            const conversation = conversations.get(key);
            
            // Update if this message is newer
            if (new Date(message.CREATED_AT) > new Date(conversation.lastMessageTime)) {
                conversation.lastMessage = message.MESSAGE_BODY;
                conversation.lastMessageTime = message.CREATED_AT;
                conversation.orderId = message.ORDER_ID;
            }
            
            // Count unread messages
            if (message.TO_USER_ID === this.getCurrentUserId() && message.IS_READ === 0) {
                conversation.unreadCount++;
            }
        });
        
        return Array.from(conversations.values()).sort((a, b) => 
            new Date(b.lastMessageTime) - new Date(a.lastMessageTime)
        );
    }

    renderConversations(conversations, container) {
        if (!conversations || conversations.length === 0) {
            container.innerHTML = '<p class="no-conversations">No conversations found</p>';
            return;
        }

        container.innerHTML = conversations.map(conv => `
            <div class="conversation-item ${this.currentConversation === conv.otherUserId ? 'active' : ''}" 
                 data-user-id="${conv.otherUserId}">
                <div class="conversation-header">
                    <h4>${conv.otherUsername} <span class="user-role">(${conv.otherUserRole})</span></h4>
                    ${conv.unreadCount > 0 ? `<span class="unread-badge">${conv.unreadCount}</span>` : ''}
                </div>
                <p class="last-message">${this.truncateText(conv.lastMessage, 50)}</p>
                <span class="message-time">${this.formatTime(conv.lastMessageTime)}</span>
                ${conv.orderId ? `<span class="order-tag">Order: ${conv.orderId}</span>` : ''}
            </div>
        `).join('');
    }

    renderMessages(messages, container) {
        if (!messages || messages.length === 0) {
            container.innerHTML = '<p class="no-messages">No messages in this conversation</p>';
            return;
        }

        container.innerHTML = messages.map(message => `
            <div class="message ${message.FROM_USER_ID === this.getCurrentUserId() ? 'sent' : 'received'} ${message.IS_READ === 0 ? 'unread' : ''}">
                <div class="message-header">
                    <span class="sender">${message.FROM_USERNAME}</span>
                    <span class="time">${this.formatTime(message.CREATED_AT)}</span>
                </div>
                ${message.SUBJECT ? `<div class="message-subject">${message.SUBJECT}</div>` : ''}
                <div class="message-body">${message.MESSAGE_BODY}</div>
                ${message.ORDER_ID ? `<div class="message-order">Related to order: ${message.ORDER_ID}</div>` : ''}
                ${message.IS_READ === 0 && message.TO_USER_ID === this.getCurrentUserId() ? 
                    `<button class="mark-read-btn" data-message-id="${message.MESSAGE_ID}">Mark as read</button>` : ''}
            </div>
        `).join('');

        // Scroll to bottom
        container.scrollTop = container.scrollHeight;
    }

    setupEventListeners(container) {
        // Conversation selection
        container.addEventListener('click', (e) => {
            const conversationItem = e.target.closest('.conversation-item');
            if (conversationItem) {
                const userId = conversationItem.getAttribute('data-user-id');
                this.selectConversation(userId);
            }
            
            // Mark as read
            if (e.target.classList.contains('mark-read-btn')) {
                const messageId = e.target.getAttribute('data-message-id');
                this.markMessageAsRead(messageId);
            }
        });

        // Send message
        const sendBtn = document.getElementById('sendMessageBtn');
        const messageInput = document.getElementById('newMessage');
        
        if (sendBtn && messageInput) {
            sendBtn.addEventListener('click', () => this.sendNewMessage());
            messageInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    this.sendNewMessage();
                }
            });
        }
    }

    async selectConversation(userId) {
        this.currentConversation = userId;
        
        // Update UI
        document.querySelectorAll('.conversation-item').forEach(item => {
            item.classList.remove('active');
        });
        document.querySelector(`[data-user-id="${userId}"]`).classList.add('active');
        
        // Load messages for this conversation
        const messages = await this.loadMessages({ conversationWith: userId });
        const messagesContainer = document.getElementById('selectedConversation');
        this.renderMessages(messages, messagesContainer);
        
        // Mark all messages as read
        this.markAllAsReadInConversation(userId);
    }

    async sendNewMessage() {
        if (!this.currentConversation) {
            this.showNotification('Please select a conversation first', 'error');
            return;
        }

        const messageInput = document.getElementById('newMessage');
        const messageText = messageInput.value.trim();
        
        if (!messageText) {
            this.showNotification('Please enter a message', 'error');
            return;
        }

        try {
            const messageData = {
                toUserId: this.currentConversation,
                messageBody: messageText,
                subject: document.getElementById('messageSubject')?.value || ''
            };

            await this.sendMessage(messageData);
            
            // Clear input
            messageInput.value = '';
            
            // Reload messages
            const messages = await this.loadMessages({ conversationWith: this.currentConversation });
            const messagesContainer = document.getElementById('selectedConversation');
            this.renderMessages(messages, messagesContainer);
            
            this.showNotification('Message sent successfully!', 'success');
        } catch (error) {
            this.showNotification('Error sending message', 'error');
        }
    }

    async markMessageAsRead(messageId) {
        try {
            await this.markAsRead(messageId);
            
            // Update UI
            const messageElement = document.querySelector(`[data-message-id="${messageId}"]`);
            if (messageElement) {
                messageElement.closest('.message').classList.remove('unread');
                messageElement.remove();
            }
            
            // Update unread count in conversations list
            this.refreshConversations();
        } catch (error) {
            console.error('Error marking message as read:', error);
        }
    }

    async markAllAsReadInConversation(userId) {
        try {
            const messages = await this.loadMessages({ conversationWith: userId });
            const unreadMessages = messages.filter(msg => 
                msg.TO_USER_ID === this.getCurrentUserId() && msg.IS_READ === 0
            );
            
            for (const message of unreadMessages) {
                await this.markAsRead(message.MESSAGE_ID);
            }
            
            this.refreshConversations();
        } catch (error) {
            console.error('Error marking all as read:', error);
        }
    }

    refreshConversations() {
        if (typeof window.loadConversations === 'function') {
            window.loadConversations();
        }
    }

    startPolling(interval = 30000) { // 30 seconds
        this.stopPolling();
        this.pollingInterval = setInterval(() => {
            this.refreshConversations();
        }, interval);
    }

    stopPolling() {
        if (this.pollingInterval) {
            clearInterval(this.pollingInterval);
            this.pollingInterval = null;
        }
    }

    getCurrentUserId() {
        const user = JSON.parse(localStorage.getItem('userData') || '{}');
        return user.userId;
    }

    truncateText(text, maxLength) {
        if (text.length <= maxLength) return text;
        return text.substring(0, maxLength) + '...';
    }

    formatTime(timestamp) {
        const date = new Date(timestamp);
        const now = new Date();
        const diff = now - date;
        
        if (diff < 60000) { // Less than 1 minute
            return 'Just now';
        } else if (diff < 3600000) { // Less than 1 hour
            return `${Math.floor(diff / 60000)}m ago`;
        } else if (diff < 86400000) { // Less than 1 day
            return `${Math.floor(diff / 3600000)}h ago`;
        } else {
            return date.toLocaleDateString();
        }
    }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 1rem 1.5rem;
            background: ${type === 'success' ? '#27ae60' : type === 'error' ? '#e74c3c' : '#3498db'};
            color: white;
            border-radius: 4px;
            z-index: 1000;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.remove();
        }, 3000);
    }
}

export default Messages;