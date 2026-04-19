import os
import re

def update_file(filepath):
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()
    
    # 1. 添加更新日志按钮
    download_pattern = r'(<a href="http://b-bu.cn/b00g45cvaf"[\s\S]*?</a>\s*)(<span[\s\S]*?</span>\s*)<a href="#"[\s\S]*?</a>'
    download_replace = r'\1\2<button onclick="toggleChangelog()" class="px-6 py-2 glass-card hover:bg-white/80 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg transition"><i class="fa-solid fa-history mr-2"></i>更新日志</button> <a href="#" class="px-6 py-2 glass-card hover:bg-white/80 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg transition"><i class="fa-brands fa-github mr-2"></i>源码</a>'
    
    if re.search(download_pattern, content):
        content = re.sub(download_pattern, download_replace, content)
    else:
        print(f"Warning: Download button not found in {filepath}")
        return False
    
    # 2. 添加更新日志模态框
    modal = '''

    <!-- 更新日志模态框 -->
    <div id="changelogModal" class="fixed inset-0 z-[60] hidden">
        <div class="absolute inset-0 bg-black/50 backdrop-blur-sm" onclick="toggleChangelog()"></div>
        <div class="relative flex items-center justify-center min-h-screen p-4">
            <div class="glass-card rounded-2xl max-w-2xl w-full max-h-[80vh] overflow-y-auto shadow-2xl">
                <div class="p-6 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
                    <h3 class="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <i class="fa-solid fa-clock-rotate-left text-yellow-500"></i>
                        更新日志
                    </h3>
                    <button onclick="toggleChangelog()" class="text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition">
                        <i class="fa-solid fa-xmark text-xl"></i>
                    </button>
                </div>
                <div class="p-6 space-y-6">
                    <!-- v1.x.x -->
                    <div class="relative pl-8 border-l-2 border-yellow-500">
                        <div class="absolute -left-2.5 top-0 w-5 h-5 rounded-full bg-yellow-500 flex items-center justify-center">
                            <i class="fa-solid fa-star text-white text-xs"></i>
                        </div>
                        <div class="flex items-center gap-2 mb-2">
                            <span class="px-3 py-1 bg-yellow-100 dark:bg-yellow-900/50 text-yellow-700 dark:text-yellow-300 text-sm font-bold rounded-full">v1.0.0</span>
                            <span class="text-sm text-slate-500 dark:text-slate-400">2026-04-19</span>
                        </div>
                        <h4 class="font-bold text-slate-900 dark:text-white mb-2">✨ 当前版本</h4>
                        <ul class="space-y-1 text-slate-600 dark:text-slate-300 text-sm">
                            <li class="flex items-start gap-2">
                                <i class="fa-solid fa-check text-green-500 mt-0.5"></i>
                                插件核心功能完善
                            </li>
                            <li class="flex items-start gap-2">
                                <i class="fa-solid fa-check text-green-500 mt-0.5"></i>
                                优化性能和稳定性
                            </li>
                            <li class="flex items-start gap-2">
                                <i class="fa-solid fa-check text-green-500 mt-0.5"></i>
                                修复已知问题
                            </li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <script>
        function toggleChangelog() {
            const modal = document.getElementById('changelogModal');
            modal.classList.toggle('hidden');
        }'''
    
    script_pattern = r'(</div>\s*<script>)'
    if re.search(script_pattern, content):
        content = re.sub(script_pattern, modal + '\n' + r'\1', content)
    else:
        print(f"Warning: Script section not found in {filepath}")
        return False
    
    with open(filepath, 'w', encoding='utf-8') as f:
        f.write(content)
    
    print(f"Updated: {filepath}")
    return True

if __name__ == '__main__':
    pages = [
        'rank.html',
        'statslb.html',
        'ikmsg.html',
        'broadcast.html',
        'suicide.html',
        'chatfilter.html',
        'weathertime.html',
        'private.html',
        'groupannounce.html',
        'ikban.html'
    ]
    
    for page in pages:
        if os.path.exists(page):
            update_file(page)
        else:
            print(f"File not found: {page}")
