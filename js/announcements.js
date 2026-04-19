document.addEventListener('DOMContentLoaded', () => {
    // 配置文件路径
    const ANNOUNCEMENTS_URL = 'js/announcements.json';

    // 获取公告数据
    fetch(ANNOUNCEMENTS_URL)
        .then(response => response.json())
        .then(data => {
            // 筛选出激活的公告，并按日期倒序排列
            const activeAnnouncements = data
                .filter(item => item.active)
                .sort((a, b) => new Date(b.date) - new Date(a.date));

            if (activeAnnouncements.length > 0) {
                // 取最新的一个公告显示
                const latest = activeAnnouncements[0];
                checkAndShowAnnouncement(latest);
            }
        })
        .catch(error => console.error('无法加载公告:', error));
});

function checkAndShowAnnouncement(announcement) {
    const storageKey = `ik_announcement_read_${announcement.id}`;
    const hasRead = localStorage.getItem(storageKey);

    // 如果未读过，则显示
    if (!hasRead) {
        showAnnouncementModal(announcement, storageKey);
    }
}

function showAnnouncementModal(data, storageKey) {
    // 创建弹窗容器
    const overlay = document.createElement('div');
    overlay.className = 'announcement-overlay';
    
    // 构建 HTML 内容
    overlay.innerHTML = `
        <div class="announcement-card">
            <button class="announcement-close" onclick="closeAnnouncement(this, '${storageKey}')">
                <i class="fa-solid fa-xmark"></i>
            </button>
            <div class="announcement-header">
                <span class="announcement-date"><i class="fa-regular fa-calendar-days mr-1"></i> ${data.date}</span>
                <h2 class="announcement-title">
                    ${data.type === 'update' ? '<i class="fa-solid fa-rocket text-indigo-500"></i>' : 
                      data.type === 'notice' ? '<i class="fa-solid fa-triangle-exclamation text-amber-500"></i>' : 
                      '<i class="fa-solid fa-bullhorn text-pink-500"></i>'}
                    ${data.title}
                </h2>
            </div>
            <div class="announcement-content">
                ${data.content}
            </div>
            <button class="announcement-btn" onclick="closeAnnouncement(this, '${storageKey}')">
                我已知晓
            </button>
        </div>
    `;

    document.body.appendChild(overlay);

    // 强制回流后添加 show 类以触发 transition
    requestAnimationFrame(() => {
        overlay.classList.add('show');
    });
}

// 全局关闭函数
window.closeAnnouncement = function(element, storageKey) {
    const overlay = element.closest('.announcement-overlay');
    if (overlay) {
        overlay.classList.remove('show');
        setTimeout(() => {
            overlay.remove();
        }, 400); // 等待动画结束
    }
    // 标记为已读
    if (storageKey) {
        localStorage.setItem(storageKey, 'true');
    }
};
