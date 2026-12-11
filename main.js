
<!DOCTYPE html>
<html lang="fa" dir="rtl">
<head>
  <meta charset="UTF-8">
  <title>مدیریت بازی‌ها و برنامه‌ها</title>
  <style>
    body { font-family: Tahoma, sans-serif; background: #0f172a; color: #f8fafc; margin: 0; padding: 30px; }
    .header { display: flex; justify-content: space-between; align-items: center; max-width: 1100px; margin: 0 auto 30px; border-bottom: 2px solid #1e293b; padding-bottom: 15px; }
    h1 { color: #38bdf8; margin: 0; font-size: 24px; }
    .btn-add { background: #10b981; color: white; border: none; padding: 12px 20px; border-radius: 8px; cursor: pointer; font-weight: bold; font-size: 15px; }
    .btn-add:hover { background: #059669; }
    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 20px; max-width: 1100px; margin: auto; }
    .card { background: #1e293b; border: 1px solid #334155; border-radius: 12px; padding: 20px; display: flex; flex-direction: column; justify-content: space-between; transition: 0.2s; }
    .card:hover { border-color: #38bdf8; transform: translateY(-3px); }
    .title { font-size: 17px; font-weight: bold; margin-bottom: 20px; cursor: pointer; color: #e2e8f0; word-break: break-word; }
    .actions { display: flex; gap: 8px; }
    .btn { flex: 1; padding: 8px; border: none; border-radius: 6px; cursor: pointer; font-family: Tahoma; font-size: 13px; font-weight: bold; }
    .btn-open { background: #0284c7; color: white; }
    .btn-rename { background: #f59e0b; color: white; }
    .btn-delete { background: #ef4444; color: white; }
    #back-btn { position: fixed; top: 15px; left: 15px; background: #ef4444; color: white; border: none; padding: 10px 18px; border-radius: 8px; cursor: pointer; font-weight: bold; display: none; z-index: 9999; box-shadow: 0 4px 10px rgba(0,0,0,0.5); }
    iframe { position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; border: none; display: none; background: white; }
    #modal { display: none; position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.7); justify-content: center; align-items: center; z-index: 10000; }
    .modal-box { background: #1e293b; padding: 25px; border-radius: 12px; width: 320px; text-align: center; }
    .modal-box input { width: 90%; padding: 10px; margin: 15px 0; border-radius: 6px; border: 1px solid #475569; background: #0f172a; color: white; font-family: Tahoma; }
  </style>
</head>
<body>
  <button id="back-btn" onclick="goHome()">خروج به منوی اصلی 🏠</button>
  
  <div id="menu">
    <div class="header">
      <h1>🚀 مرکز بازی‌ها و برنامه‌های آفلاین</h1>
      <button class="btn-add" onclick="addNewApp()">+ افزودن برنامه / بازی جدید</button>
    </div>
    <div class="grid" id="app-list"></div>
  </div>

  <iframe id="app-frame"></iframe>

  <div id="modal">
    <div class="modal-box">
      <h3>تغییر نام فایل</h3>
      <input type="text" id="new-name-input" placeholder="نام جدید را بنویسید...">
      <div class="actions">
        <button class="btn btn-open" onclick="confirmRename()">ذخیره</button>
        <button class="btn btn-delete" onclick="closeModal()">انصراف</button>
      </div>
    </div>
  </div>

  <script>
    const { ipcRenderer } = require('electron');
    let selectedFileToRename = '';

    async function renderList() {
      const files = await ipcRenderer.invoke('get-apps');
      const list = document.getElementById('app-list');
      list.innerHTML = '';

      files.forEach(file => {
        const cleanName = file.replace('.html', '');
        const card = document.createElement('div');
        card.className = 'card';
        card.innerHTML = `
          <div class="title" onclick="openApp('${file}')">${cleanName}</div>
          <div class="actions">
            <button class="btn btn-open" onclick="openApp('${file}')">اجرا ▶️</button>
            <button class="btn btn-rename" onclick="openRenameModal('${file}')">نام ✏️</button>
            <button class="btn btn-delete" onclick="deleteApp('${file}')">حذف 🗑️</button>
          </div>
        `;
        list.appendChild(card);
      });
    }

    async function openApp(file) {
      const fullPath = await ipcRenderer.invoke('get-app-path', file);
      document.getElementById('menu').style.display = 'none';
      const frame = document.getElementById('app-frame');
      frame.src = fullPath;
      frame.style.display = 'block';
      document.getElementById('back-btn').style.display = 'block';
    }

    function goHome() {
      const frame = document.getElementById('app-frame');
      frame.src = '';
      frame.style.display = 'none';
      document.getElementById('back-btn').style.display = 'none';
      document.getElementById('menu').style.display = 'block';
    }

    async function deleteApp(file) {
      if (confirm(`آیا از حذف "${file.replace('.html', '')}" مطمئن هستید؟`)) {
        await ipcRenderer.invoke('delete-app', file);
        renderList();
      }
    }

    function openRenameModal(file) {
      selectedFileToRename = file;
      document.getElementById('new-name-input').value = file.replace('.html', '');
      document.getElementById('modal').style.display = 'flex';
    }

    function closeModal() {
      document.getElementById('modal').style.display = 'none';
    }

    async function confirmRename() {
      const newName = document.getElementById('new-name-input').value.trim();
      if (newName) {
        await ipcRenderer.invoke('rename-app', selectedFileToRename, newName);
        closeModal();
        renderList();
      }
    }

    async function addNewApp() {
      const added = await ipcRenderer.invoke('add-app');
      if (added) renderList();
    }

    renderList();
  </script>
</body>
</html>
