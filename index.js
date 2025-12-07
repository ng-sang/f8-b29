const BASE_URL = 'https://dummyjson.com/posts';

// --- DOM ELEMENTS ---
const blogListContainer = document.getElementById('blog-list-container');
const searchInput = document.getElementById('search-input');
const btnNewest = document.getElementById('sort-newest');
const btnOldest = document.getElementById('sort-oldest');

// Detail Modal Elements
const detailModal = document.getElementById('detail-modal');
const modalLoading = document.getElementById('modal-loading');
const modalContent = document.getElementById('modal-content');
const closeModalBtn = document.getElementById('close-modal-btn');
const mTitle = document.getElementById('modal-title');
const mBody = document.getElementById('modal-body');
const mEditBtn = document.getElementById('modal-edit-btn');
const mDeleteBtn = document.getElementById('modal-delete-btn');

// Form Modal Elements
const formModal = document.getElementById('form-modal');
const formTitle = document.getElementById('form-title');
const inputId = document.getElementById('post-id');
const inputTitle = document.getElementById('input-title');
const inputBody = document.getElementById('input-body');
const btnSave = document.getElementById('btn-save');

// State
let currentFilter = { keyword: '', sortBy: 'id', order: 'desc' };
let fetchTimeout = null; 


// 1. LOAD DANH SÁCH

function loadPosts() {
    let url = currentFilter.keyword.length > 0 
        ? `${BASE_URL}/search?q=${currentFilter.keyword}` 
        : `${BASE_URL}?`;

    const separator = url.includes('?') ? '&' : '?';
    url += `${separator}sortBy=${currentFilter.sortBy}&order=${currentFilter.order}`;
    
    fetchPosts(url);
}

async function fetchPosts(url) {
    blogListContainer.innerHTML = `<div class="text-center py-10"><div class="loader mx-auto"></div><p class="mt-2 text-gray-500">Đang tải dữ liệu...</p></div>`;

    try {
        const response = await fetch(url);
        const data = await response.json();
        renderPosts(data.posts);
    } catch (error) {
        console.error("Lỗi:", error);
        blogListContainer.innerHTML = `<p class="text-center text-red-500 mt-10">Đã xảy ra lỗi khi tải dữ liệu.</p>`;
    }
}

// hàm renders danh sách
function renderPosts(posts) {
    if (!posts || posts.length === 0) {
        blogListContainer.innerHTML = `<p class="text-center text-gray-500 text-xl mt-10">Không tìm thấy bài viết nào.</p>`;
        return;
    }

    const html = posts.map(post => {
        // Cắt ngắn nội dung 
        const shortBody = post.body.length > 100 ? post.body.substring(0, 100) + '...' : post.body;
        
        return `
            <div id="post-card-${post.id}" 
                 class="bg-white h-[150px] p-4 rounded-lg shadow border hover:shadow-lg transition cursor-pointer flex flex-wrap items-center justify-between gap-4 group" 
                 onclick="openDetailModal(${post.id})">
                
                <!-- Phần Nội Dung  -->
                <div class="flex-grow overflow-hidden">
                    <h3 class="post-title text-lg font-bold text-gray-800 hover:text-blue-600 transition truncate">
                        ${post.title}
                    </h3>
                    <p class="post-body text-gray-500 text-sm truncate">
                        ${shortBody}
                    </p>
                </div>

                <!-- Phần Nút Bấm  -->
                <div class="relative flex-shrink-0 flex gap-2 w-full  group-hover:opacity-100 transition-opacity duration-200" onclick="event.stopPropagation()">
                    <button onclick="prepareEditPost(${post.id})" class="absolute  right-[80px] bottom-[-15px]  text-yellow-500 hover:text-white hover:bg-yellow-500  w-[50px] h-8 flex items-center justify-center border border-yellow-500 rounded transition" title="Sửa">
                         Thêm
                    </button>
                    <button onclick="confirmDeletePost(${post.id})" class="absolute right-[10px] bottom-[-15px] text-red-500 hover:text-white hover:bg-red-500 w-[50px] h-8 flex items-center justify-center border border-red-500 rounded transition" title="Xóa">
                         Xóa
                    </button>
                </div>
            </div>
        `;
    }).join('');

    blogListContainer.innerHTML = html;
}


//MODAL CHI TIẾT

window.openDetailModal = async function(id) {
    detailModal.classList.remove('hidden');
    modalLoading.classList.remove('hidden');
    modalContent.classList.add('hidden');

    try {
        const response = await fetch(`${BASE_URL}/${id}`);
        let post;
        if (response.ok) {
            post = await response.json();
        } else {
            // Fallback lấy từ DOM nếu ID ảo
            const card = document.getElementById(`post-card-${id}`);
            post = {
                id: id,
                title: card.querySelector('.post-title').innerText,
                body: card.querySelector('.post-body').innerText 
            };
        }

        // Đổ dữ liệu vào Modal 
        mTitle.innerText = post.title;
        mBody.innerText = post.body;

        mEditBtn.onclick = () => {
            detailModal.classList.add('hidden');
            prepareEditPost(post.id, post); 
        };
        mDeleteBtn.onclick = () => {
            confirmDeletePost(post.id, true);
        };

        modalLoading.classList.add('hidden');
        modalContent.classList.remove('hidden');

    } catch (error) {
        console.error(error);
        alert("Không thể tải chi tiết.");
        detailModal.classList.add('hidden');
    }
}


// Thêm và sửa


window.openAddModal = function() {
    formModal.classList.remove('hidden');
    formTitle.innerText = "Thêm bài viết mới";
    inputId.value = ''; 
    inputTitle.value = '';
    inputBody.value = '';
    btnSave.innerHTML = '<i class="fa-solid fa-save"></i> Lưu';
}

window.prepareEditPost = async function(id, loadedPost = null) {
    formModal.classList.remove('hidden');
    formTitle.innerText = "Sửa bài viết"; 
    inputId.value = id; 
    btnSave.innerHTML = '<i class="fa-solid fa-sync"></i> Cập nhật';

    if (loadedPost) {
        inputTitle.value = loadedPost.title;
        inputBody.value = loadedPost.body;
        return;
    }

    try {
        inputTitle.value = "Đang tải...";
        inputBody.value = "Đang tải...";
        btnSave.disabled = true;

        const res = await fetch(`${BASE_URL}/${id}`);
        const post = await res.json();
        
        inputTitle.value = post.title;
        inputBody.value = post.body;
    } catch (e) {
        const card = document.getElementById(`post-card-${id}`);
        inputTitle.value = card.querySelector('.post-title').innerText;
        inputBody.value = card.querySelector('.post-body').innerText;
    } finally {
        btnSave.disabled = false;
    }
}

window.handleSavePost = async function(e) {
    e.preventDefault();

    const id = inputId.value;
    const title = inputTitle.value;
    const body = inputBody.value;
    const isEditing = !!id;

    const originalBtnContent = btnSave.innerHTML;
    btnSave.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Xử lý...';
    btnSave.disabled = true;

    try {
        const url = isEditing ? `${BASE_URL}/${id}` : `${BASE_URL}/add`;
        const method = isEditing ? 'PUT' : 'POST';
        
        const response = await fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title, body, userId: 5 })
        });

        const data = await response.json();

        if (isEditing) {
            const card = document.getElementById(`post-card-${id}`);
            if (card) {
                card.querySelector('.post-title').innerText = title;
                card.querySelector('.post-body').innerText = body.length > 100 ? body.substring(0, 100) + '...' : body;
                
                card.classList.remove('border-gray-200');
                card.classList.add('border-green-500', 'bg-green-50');
                setTimeout(() => card.classList.remove('border-green-500', 'bg-green-50'), 1500);
            }
            alert("Đã cập nhật bài viết!");
        } else {
            // Thêm DOM mới :dạng List ngang
            const newId = data.id; 
            const shortBody = body.length > 100 ? body.substring(0, 100) + '...' : body;
            
            const newHtml = `
            <div id="post-card-${newId}" 
                 class="bg-green-50 border border-green-500 p-4 rounded-lg shadow hover:shadow-lg transition cursor-pointer flex flex-row items-center justify-between gap-4 group animate-fade-in" 
                 onclick="openDetailModal(${newId})">
                
                <div class="flex-grow overflow-hidden">
                    <h3 class="post-title text-lg font-bold text-gray-800 hover:text-blue-600 transition truncate">
                        ${title} <span class="text-xs bg-green-200 text-green-800 px-2 py-0.5 rounded ml-2">Mới</span>
                    </h3>
                    <p class="post-body text-gray-500 text-sm truncate">
                        ${shortBody}
                    </p>
                </div>

                <div class="flex-shrink-0 flex gap-2" onclick="event.stopPropagation()">
                    <button onclick="prepareEditPost(${newId})" class="text-yellow-500 hover:text-white hover:bg-yellow-500 w-8 h-8 flex items-center justify-center border border-yellow-500 rounded transition">
                        <i class="fa-solid fa-pen"></i>
                    </button>
                    <button onclick="confirmDeletePost(${newId})" class="text-red-500 hover:text-white hover:bg-red-500 w-8 h-8 flex items-center justify-center border border-red-500 rounded transition">
                        <i class="fa-solid fa-trash"></i>
                    </button>
                </div>
            </div>`;
            
            blogListContainer.insertAdjacentHTML('afterbegin', newHtml);
            alert("Thêm mới thành công!");
        }
        
        closeFormModal();

    } catch (error) {
        console.error(error);
        alert("Có lỗi xảy ra!");
    } finally {
        btnSave.innerHTML = originalBtnContent;
        btnSave.disabled = false;
    }
}


// Xóa

window.confirmDeletePost = async function(id, isFromModal = false) {
    if (!confirm("Bạn chắc chắn muốn xóa bài viết này?")) return;

    try {
        const response = await fetch(`${BASE_URL}/${id}`, { method: 'DELETE' });
        
        // Hiệu ứng xóa
        const card = document.getElementById(`post-card-${id}`);
        if (card) {
            card.style.transition = "all 0.5s";
            card.style.opacity = "0";
            card.style.transform = "translateX(50px)";
            setTimeout(() => card.remove(), 500);
        }

        if (isFromModal) detailModal.classList.add('hidden');

    } catch (error) {
        console.error(error);
        alert("Lỗi khi xóa.");
    }
}

//  UTILS 
window.closeFormModal = () => formModal.classList.add('hidden');

closeModalBtn.addEventListener('click', () => detailModal.classList.add('hidden'));
detailModal.addEventListener('click', (e) => { if(e.target === detailModal) detailModal.classList.add('hidden'); });
formModal.addEventListener('click', (e) => { if(e.target === formModal) closeFormModal(); });

// Search & Sort logic
searchInput.addEventListener('input', (e) => {
    currentFilter.keyword = e.target.value.trim();
    clearTimeout(fetchTimeout);
    fetchTimeout = setTimeout(loadPosts, 500);
});

btnNewest.addEventListener('click', () => { updateSortUI('newest'); currentFilter.order = 'desc'; loadPosts(); });
btnOldest.addEventListener('click', () => { updateSortUI('oldest'); currentFilter.order = 'asc'; loadPosts(); });

function updateSortUI(type) {
    if (type === 'newest') {
        btnNewest.className = "border border-blue-600 text-blue-600 bg-white px-4 py-2 rounded-lg hover:bg-blue-50 transition active:bg-blue-100";
        btnOldest.className = "border border-gray-400 text-gray-600 bg-white px-4 py-2 rounded-lg hover:bg-gray-200 transition";
    } else {
        btnOldest.className = "border border-blue-600 text-blue-600 bg-white px-4 py-2 rounded-lg hover:bg-blue-50 transition active:bg-blue-100";
        btnNewest.className = "border border-gray-400 text-gray-600 bg-white px-4 py-2 rounded-lg hover:bg-gray-200 transition";
    }
}

updateSortUI('newest');
loadPosts();