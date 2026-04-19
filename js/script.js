// --- 页面路由逻辑 ---
function switchPage(pageId) {
    // 隐藏所有页面
    document.querySelectorAll('.page-section').forEach(el => {
        el.classList.remove('active');
    });

    // 显示目标页面
    const target = document.getElementById(`page-${pageId}`);
    if (target) {
        target.classList.add('active');
        window.scrollTo(0, 0);
    }
}

function scrollToSection(id) {
    // 确保我们在首页
    if (!document.getElementById('page-home').classList.contains('active')) {
        switchPage('home');
        // 等待DOM切换后再滚动
        setTimeout(() => {
            document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
        }, 100);
    } else {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    }
}

// --- 主题切换逻辑 ---
function toggleTheme() {
    const html = document.documentElement;
    if (html.classList.contains('dark')) {
        html.classList.remove('dark');
        localStorage.setItem('theme', 'light');
    } else {
        html.classList.add('dark');
        localStorage.setItem('theme', 'dark');
    }
}

// 初始化主题
if (localStorage.getItem('theme') === 'dark' || (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
    document.documentElement.classList.add('dark');
} else {
    document.documentElement.classList.remove('dark');
}
// --- 搜索功能逻辑 ---
const searchInput = document.getElementById('plugin-search');
if (searchInput) {
    searchInput.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase();
        const pluginCards = document.querySelectorAll('#plugins-list .glass-card.group'); // 只选择插件卡片(带有group类的)

        pluginCards.forEach(card => {
            const title = card.querySelector('h3')?.textContent.toLowerCase() || '';
            const desc = card.querySelector('p')?.textContent.toLowerCase() || '';

            if (title.includes(query) || desc.includes(query)) {
                card.style.display = 'block';
                // 恢复动画效果
                card.style.animation = 'fadeIn 0.5s';
            } else {
                card.style.display = 'none';
            }
        });

        // 自动跳转到插件列表区域如果用户在搜索
        if (query.length > 0) {
            const pluginsSection = document.getElementById('plugins-list');
            if (pluginsSection) {
                // 可选：如果用户开始输入，确保可以看到列表
                // pluginsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        }
    });
}
// --- 移动端菜单逻辑 ---
function toggleMenu() {
    const overlay = document.getElementById('mobile-menu-overlay');
    const menu = document.getElementById('mobile-menu');

    if (overlay && menu) {
        if (menu.classList.contains('translate-x-full')) {
            // 打开菜单
            overlay.classList.remove('hidden');
            // 确保 display:block 后再应用 opacity
            requestAnimationFrame(() => {
                overlay.classList.remove('opacity-0');
            });
            menu.classList.remove('translate-x-full');
        } else {
            // 关闭菜单
            overlay.classList.add('opacity-0');
            menu.classList.add('translate-x-full');
            // 等待过渡动画结束后隐藏
            setTimeout(() => {
                overlay.classList.add('hidden');
            }, 300);
        }
    }
}
