
// =========================
// 0xWon - Security Archive
// =========================

const content = document.getElementById("content");
const breadcrumb = document.getElementById("breadcrumb");
const sidebar = document.getElementById("sidebar");

const categories = {
    development: "개발",
    ctf: "CTF/Wargame",
    bugbounty: "Bug Bounty",
    docs: "블로그/기술문서",
    papers: "논문/컨퍼런스",
    activities: "공모전/자격증"
};

const planning = {
    goals: "2027 Goals",
    winter: "Winter Plan",
    calendar: "Calendar"
};

let posts = [];
let goals = [];
let winter = [];
let events = [];

let renderVersion = 0;

const now = new Date();

let calendarYear = now.getFullYear();
let calendarMonth = now.getMonth();

// =========================
// Utility
// =========================

function escapeHTML(value) {
    return String(value ?? "").replace(
        /[&<>"']/g,
        char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[char]
    );
}

async function loadJSON(path) {
    try {
        const response = await fetch(path);

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
            throw new Error("Invalid data format");
        }

        return data;

    } catch (error) {
        console.warn(`Cannot load ${path}`, error);
        return [];
    }
}

async function loadData() {
    [posts, goals, winter, events] = await Promise.all([
        loadJSON("data/posts.json"),
        loadJSON("data/goals.json"),
        loadJSON("data/winter.json"),
        loadJSON("data/calendar.json")
    ]);

    posts.sort((a, b) =>
        String(b.date || "").localeCompare(
            String(a.date || "")
        )
    );
}

// =========================
// Notion Components
// =========================

const pageIcons = {
    home: "house",
    goals: "target",
    winter: "list-todo",
    calendar: "calendar-days",
    development: "code-xml",
    ctf: "terminal",
    bugbounty: "bug",
    docs: "file-text",
    papers: "book-open",
    activities: "award"
};

function pageLinks(items) {
    return Object.entries(items).map(([id, name]) => `
        <a class="page-link" href="#${id}">
            <i data-lucide="${pageIcons[id] || "file-text"}"></i>
            <span>${escapeHTML(name)}</span>
        </a>
    `).join("");
}

function task(id, text) {
    const key = `0xwon-task-${id}`;

    let checked = false;

    try {
        checked = localStorage.getItem(key) === "true";
    } catch (error) {
        console.warn("Storage unavailable", error);
    }

    return `
        <label class="task">
            <input
                type="checkbox"
                data-task="${escapeHTML(key)}"
                ${checked ? "checked" : ""}
            >
            <span>${escapeHTML(text)}</span>
        </label>
    `;
}

function taskGroup(group, prefix, index) {
    const tasks = group.tasks || [];

    return tasks.map((item, taskIndex) => {
        const text = typeof item === "string"
            ? item
            : item.text;

        const id = typeof item === "string"
            ? taskIndex
            : item.id ?? taskIndex;

        return task(
            `${prefix}-${group.id ?? index}-${id}`,
            text
        );
    }).join("");
}

function statusTag(status) {
    let className = "";

    if (status === "완료") {
        className = "completed";
    } else if (
        status === "진행 중" ||
        status === "작성 중" ||
        status === "학습 중"
    ) {
        className = "progress";
    }

    return `
        <span class="tag ${className}">
            ${escapeHTML(status || "기록")}
        </span>
    `;
}

// =========================
// Post Database
// =========================

function postTable(items) {
    if (!items.length) {
        return `
            <p class="muted">
                아직 등록된 게시글이 없습니다.
            </p>
        `;
    }

    return `
        <div class="table-wrapper">
            <table>
                <thead>
                    <tr>
                        <th>제목</th>
                        <th>카테고리</th>
                        <th>작성일</th>
                        <th>상태</th>
                    </tr>
                </thead>

                <tbody>
                    ${items.map(post => `
                        <tr>
                            <td>
                                <a
                                    class="post-link"
                                    href="#post/${encodeURIComponent(post.id)}"
                                >
                                    ▱ ${escapeHTML(post.title)}
                                </a>
                            </td>

                            <td>
                                ${escapeHTML(
                                    categories[post.category]
                                    || post.category
                                )}
                            </td>

                            <td>
                                ${escapeHTML(post.date || "-")}
                            </td>

                            <td>
                                ${statusTag(post.status)}
                            </td>
                        </tr>
                    `).join("")}
                </tbody>
            </table>
        </div>
    `;
}

// =========================
// Home
// =========================

function homePage() {
    return `
        <div class="cover"></div>

        <article class="page">

            <img
                class="profile-image"
                src="assets/images/profile/profile.png"
                alt="0xWon Profile"
            >

            <h1>0xWon</h1>

            <p class="muted">
                Security Research & Learning Archive
            </p>

            <div class="profile-info">

                <span class="label">Name</span>
                <span>최효원</span>

                <span class="label">University</span>
                <span>상명대학교</span>

                <span class="label">Major</span>
                <span>정보보안공학과</span>

                <span class="label">Interests</span>
                <span>
                    System Hacking · Reversing
                </span>

                <span class="label">GitHub</span>
                <a
                    href="https://github.com/daisy031211"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    github.com/daisy031211 ↗
                </a>

            </div>

            <hr>

            <div class="columns">

                <section>
                    <h2>Archive</h2>
                    ${pageLinks(categories)}
                </section>

                <section>
                    <h2>Planning</h2>
                    ${pageLinks(planning)}
                </section>

            </div>

            <hr>

            <h2>Recent Records</h2>

            ${postTable(posts.slice(0, 5))}

        </article>
    `;
}

// =========================
// 2027 Goals
// =========================

function goalsPage() {
    return `
        <article class="page">

            <h1>2027 Goals</h1>

            <p class="muted">
                2027년 학습 및 연구 목표
            </p>

            <hr>

            ${goals.length
                ? goals.map((group, index) => `
                    <section>

                        <h2>
                            ${escapeHTML(group.title)}
                        </h2>

                        ${group.description ? `
                            <div class="callout">
                                ${escapeHTML(group.description)}
                            </div>
                        ` : ""}

                        ${taskGroup(group, "goals", index)}

                    </section>
                `).join("")
                : `
                    <p class="muted">
                        아직 등록된 목표가 없습니다.
                    </p>
                `
            }

        </article>
    `;
}

// =========================
// Winter Plan
// =========================

function winterPage() {
    return `
        <article class="page">

            <h1>Winter Plan</h1>

            <p class="muted">
                2026–2027 겨울방학 학습 계획
            </p>

            <hr>

            <h2>Learning Roadmap</h2>

            ${winter.length
                ? winter.map((group, index) => `
                    <details>

                        <summary>
                            ${escapeHTML(group.title)}
                        </summary>

                        <div class="detail-content">

                            ${group.description ? `
                                <p>
                                    ${escapeHTML(group.description)}
                                </p>
                            ` : ""}

                            ${taskGroup(group, "winter", index)}

                        </div>

                    </details>
                `).join("")
                : `
                    <p class="muted">
                        아직 등록된 학습 계획이 없습니다.
                    </p>
                `
            }

        </article>
    `;
}

// =========================
// Calendar
// =========================

function calendarPage() {
    return `
        <article class="page">

            <h1>Calendar</h1>

            <p class="muted">
                학습 일정 및 활동 계획
            </p>

            <hr>

            <div id="calendar"></div>

        </article>
    `;
}

function drawCalendar() {
    const target = document.getElementById("calendar");

    if (!target) return;

    const firstDay = new Date(
        calendarYear,
        calendarMonth,
        1
    ).getDay();

    const lastDate = new Date(
        calendarYear,
        calendarMonth + 1,
        0
    ).getDate();

    const monthText = String(
        calendarMonth + 1
    ).padStart(2, "0");

    let html = `
        <div class="calendar-header">

            <strong>
                ${calendarYear}. ${monthText}
            </strong>

            <div>
                <button data-month="-1" aria-label="이전 달">‹</button>
                <button data-month="0">Today</button>
                <button data-month="1" aria-label="다음 달">›</button>
            </div>

        </div>

        <div class="calendar-grid">
    `;

    const weekdays = [
        "일", "월", "화", "수", "목", "금", "토"
    ];

    weekdays.forEach(day => {
        html += `
            <div class="weekday">${day}</div>
        `;
    });

    const cells = Math.ceil(
        (firstDay + lastDate) / 7
    ) * 7;

    const today = new Date();

    for (let i = 0; i < cells; i++) {

        const date = i - firstDay + 1;

        if (date < 1 || date > lastDate) {
            html += `
                <div class="calendar-day empty"></div>
            `;
            continue;
        }

        const dateText = String(date).padStart(2, "0");

        const key =
            `${calendarYear}-${monthText}-${dateText}`;

        const isToday =
            calendarYear === today.getFullYear() &&
            calendarMonth === today.getMonth() &&
            date === today.getDate();

        const dayEvents = events.filter(
            event => event.date === key
        );

        html += `
            <div class="calendar-day">

                <span class="${isToday ? "today" : ""}">
                    ${date}
                </span>

                ${dayEvents.map(event => `
                    <div class="event">
                        ${escapeHTML(event.title)}
                    </div>
                `).join("")}

            </div>
        `;
    }

    target.innerHTML = html + "</div>";
}

// =========================
// Category Pages
// =========================

function categoryPage(id) {
    const filtered = posts.filter(
        post => post.category === id
    );

    return `
        <article class="page">

            <h1>${escapeHTML(categories[id])}</h1>

            <p class="muted">
                Security Research & Learning Archive
            </p>

            <hr>

            <h2>All Posts</h2>

            <p class="muted">
                ${filtered.length} records
            </p>

            ${postTable(filtered)}

        </article>
    `;
}

// =========================
// Markdown Post Page
// =========================

async function postPage(id, version) {

    const post = posts.find(item => item.id === id);

    if (!post) {
        content.innerHTML = `
            <article class="page">
                <h1>Post not found</h1>
                <a class="page-link" href="#home">
                    ← Home
                </a>
            </article>
        `;
        return;
    }

    breadcrumb.textContent =
        `0xWon / ${categories[post.category] || "Post"} / ${post.title}`;

    document.querySelectorAll(".nav-item").forEach(link => {
        link.classList.toggle(
            "active",
            link.getAttribute("href") === `#${post.category}`
        );
    });

    content.innerHTML = `
        <article class="page">
            <p class="muted">Loading...</p>
        </article>
    `;

    try {
        if (
            typeof post.file !== "string" ||
            !/^posts\/[a-zA-Z0-9_/-]+\.md$/.test(post.file)
        ) {
            throw new Error("Invalid post path");
        }

        const response = await fetch(post.file);

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        const markdown = await response.text();

        if (version !== renderVersion) return;

        if (
            typeof marked === "undefined" ||
            typeof DOMPurify === "undefined"
        ) {
            throw new Error("Markdown library unavailable");
        }

        const rendered = DOMPurify.sanitize(
            marked.parse(markdown)
        );

        const tags = Array.isArray(post.tags)
            ? post.tags
            : [];

        content.innerHTML = `
            <article class="page">

                <a
                    class="page-link"
                    href="#${escapeHTML(post.category)}"
                >
                    ← ${escapeHTML(
                        categories[post.category] || "Archive"
                    )}
                </a>

                <h1>${escapeHTML(post.title)}</h1>

                <div class="post-meta">

                    <span>
                        ${escapeHTML(post.date || "")}
                    </span>

                    ${statusTag(post.status)}

                    ${tags.map(tag => `
                        <span class="tag">
                            ${escapeHTML(tag)}
                        </span>
                    `).join("")}

                </div>

                <hr>

                <div class="article-content">
                    ${rendered}
                </div>

            </article>
        `;

    } catch (error) {

        if (version !== renderVersion) return;

        content.innerHTML = `
            <article class="page">

                <h1>${escapeHTML(post.title)}</h1>

                <p class="muted">
                    게시글을 불러올 수 없습니다.
                </p>

                <a class="page-link" href="#home">
                    ← Home
                </a>

            </article>
        `;

        console.error(error);
    }
}

// =========================
// Page Routing
// =========================

async function render() {

    const version = ++renderVersion;

    let page = location.hash.slice(1) || "home";

    sidebar.classList.remove("open");

    window.scrollTo(0, 0);

    if (page.startsWith("post/")) {

        let id;

        try {
            id = decodeURIComponent(page.slice(5));
        } catch {
            id = "";
        }

        await postPage(id, version);
        return;
    }

    const titles = {
        home: "Home",
        ...planning,
        ...categories
    };

    if (!Object.hasOwn(titles, page)) {
        page = "home";
    }

    breadcrumb.textContent =
        `0xWon / ${titles[page]}`;

    document.title =
        page === "home"
            ? "0xWon"
            : `${titles[page]} | 0xWon`;

    document.querySelectorAll(".nav-item").forEach(link => {

        link.classList.toggle(
            "active",
            link.getAttribute("href") === `#${page}`
        );

    });

    switch (page) {

        case "home":
            content.innerHTML = homePage();
            if (window.lucide) {
                lucide.createIcons();
            }
            break;

        case "goals":
            content.innerHTML = goalsPage();
            break;

        case "winter":
            content.innerHTML = winterPage();
            break;

        case "calendar":
            content.innerHTML = calendarPage();
            drawCalendar();
            break;

        default:
            content.innerHTML = categoryPage(page);
    }
}

// =========================
// Event Listeners
// =========================

document.addEventListener("change", event => {

    if (event.target.matches("[data-task]")) {

        try {
            localStorage.setItem(
                event.target.dataset.task,
                String(event.target.checked)
            );
        } catch (error) {
            console.warn("Cannot save task", error);
        }

    }
});

document.addEventListener("click", event => {

    const button = event.target.closest("[data-month]");

    if (button) {

        const direction = Number(button.dataset.month);

        if (direction === 0) {

            const today = new Date();

            calendarYear = today.getFullYear();
            calendarMonth = today.getMonth();

        } else {

            const next = new Date(
                calendarYear,
                calendarMonth + direction,
                1
            );

            calendarYear = next.getFullYear();
            calendarMonth = next.getMonth();
        }

        drawCalendar();
    }

    if (
        sidebar.classList.contains("open") &&
        !sidebar.contains(event.target) &&
        !event.target.closest("#menu-button")
    ) {
        sidebar.classList.remove("open");
    }

});

document.getElementById("menu-button")
    .addEventListener("click", () => {
        sidebar.classList.toggle("open");
    });

window.addEventListener("hashchange", render);

// =========================
// Initialize
// =========================

async function init() {

    content.innerHTML = `
        <article class="page">
            <p class="muted">Loading workspace...</p>
        </article>
    `;

    await loadData();

    await render();
}

init();
