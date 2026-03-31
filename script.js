(() => {
  const STORAGE_KEY = "todo-items-v1";

  /** @type {{id: string, text: string, done: boolean, createdAt: number}[]} */
  let items = [];

  const $form = document.getElementById("todo-form");
  const $input = document.getElementById("todo-input");
  const $list = document.getElementById("todo-list");
  const $clearCompleted = document.getElementById("clear-completed");

  function uid() {
    // 简单但足够用：时间戳 + 随机数
    return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return;
      items = parsed
        .filter((x) => x && typeof x.id === "string" && typeof x.text === "string")
        .map((x) => ({
          id: x.id,
          text: x.text,
          done: Boolean(x.done),
          createdAt: typeof x.createdAt === "number" ? x.createdAt : Date.now(),
        }));
    } catch {
      // 忽略损坏的数据，继续使用内存中的 items
    }
  }

  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }

  function escapeHtml(s) {
    return s.replace(/[&<>"']/g, (ch) => {
      switch (ch) {
        case "&":
          return "&amp;";
        case "<":
          return "&lt;";
        case ">":
          return "&gt;";
        case '"':
          return "&quot;";
        case "'":
          return "&#39;";
        default:
          return ch;
      }
    });
  }

  function updateClearButtonState() {
    const hasDone = items.some((x) => x.done);
    $clearCompleted.disabled = !hasDone;
  }

  function render() {
    $list.innerHTML = "";

    if (items.length === 0) {
      const empty = document.createElement("li");
      empty.className = "todo-item";
      empty.style.justifyContent = "center";
      empty.style.color = "rgba(255, 255, 255, 0.6)";
      empty.textContent = "暂无待办，添加一个吧。";
      $list.appendChild(empty);
      updateClearButtonState();
      return;
    }

    for (const item of items) {
      const li = document.createElement("li");
      li.className = `todo-item${item.done ? " done" : ""}`;
      li.dataset.id = item.id;

      li.innerHTML = `
        <input type="checkbox" ${item.done ? "checked" : ""} aria-label="标记完成" />
        <span class="todo-text">${escapeHtml(item.text)}</span>
        <button class="todo-del" type="button" aria-label="删除">删除</button>
      `;

      $list.appendChild(li);
    }

    updateClearButtonState();
  }

  function addTodo(text) {
    const trimmed = text.trim();
    if (!trimmed) return;

    items.unshift({
      id: uid(),
      text: trimmed,
      done: false,
      createdAt: Date.now(),
    });

    save();
    render();
  }

  function toggleDone(id) {
    const target = items.find((x) => x.id === id);
    if (!target) return;
    target.done = !target.done;
    save();
    render();
  }

  function removeTodo(id) {
    items = items.filter((x) => x.id !== id);
    save();
    render();
  }

  function clearCompleted() {
    items = items.filter((x) => !x.done);
    save();
    render();
  }

  // 事件：新增
  $form.addEventListener("submit", (e) => {
    e.preventDefault();
    addTodo($input.value);
    $input.value = "";
    $input.focus();
  });

  // 事件：列表点击（勾选/删除）
  $list.addEventListener("click", (e) => {
    const li = e.target && e.target.closest ? e.target.closest(".todo-item") : null;
    if (!li) return;

    const id = li.dataset.id;
    if (!id) return;

    const el = e.target;
    if (el && el.matches && el.matches('input[type="checkbox"]')) {
      toggleDone(id);
      return;
    }
    if (el && el.matches && el.matches(".todo-del")) {
      removeTodo(id);
      return;
    }
  });

  // 事件：列表勾选的“直接点击 checkbox”有时不会触发 click 上的 checkbox matches
  $list.addEventListener("change", (e) => {
    const li = e.target && e.target.closest ? e.target.closest(".todo-item") : null;
    if (!li) return;
    const id = li.dataset.id;
    if (!id) return;
    const el = e.target;
    if (el && el.matches && el.matches('input[type="checkbox"]')) {
      // 用 change 的状态更新，避免 click 时的不同浏览器行为
      const target = items.find((x) => x.id === id);
      if (!target) return;
      target.done = Boolean(el.checked);
      save();
      render();
    }
  });

  $clearCompleted.addEventListener("click", () => {
    clearCompleted();
  });

  // 启动
  load();
  render();
})();

