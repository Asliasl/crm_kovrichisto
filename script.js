const Status = { NEW: 'Новая', IN_WORK: 'В работе', DONE: 'Выполнена' };
const STORAGE_KEY = 'carpet_orders';
let orders = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];

const form = document.getElementById('orderForm');
const ordersList = document.getElementById('ordersList');
const activeCountSpan = document.getElementById('activeCount');

function saveAndRender() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
    renderOrders();
    updateActiveCounter();
}

function renderOrders() {
    if (orders.length === 0) {
        ordersList.innerHTML = '<p class="text-muted">Пока нет заявок. Добавьте первую!</p>';
        return;
    }
    const sorted = [...orders].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    ordersList.innerHTML = sorted.map(order => {
        let statusClass = 'bg-secondary';
        if (order.status === Status.NEW) statusClass = 'bg-warning text-dark';
        else if (order.status === Status.IN_WORK) statusClass = 'bg-info text-dark';
        else if (order.status === Status.DONE) statusClass = 'bg-success';
        return `
            <div class="card mb-2 order-card" data-id="${order.id}">
                <div class="card-body p-3">
                    <div class="d-flex flex-wrap align-items-center justify-content-between">
                        <div class="mb-2 mb-sm-0">
                            <strong>${order.clientName}</strong> (${order.clientPhone})<br>
                            <small>${order.service}</small><br>
                            <span class="badge ${statusClass} badge-status">${order.status}</span>
                            <small class="text-muted d-block">${new Date(order.createdAt).toLocaleString()}</small>
                        </div>
                        <div class="btn-group btn-group-sm">
                            ${order.status === Status.NEW ? `<button class="btn btn-outline-primary" onclick="updateStatus('${order.id}', '${Status.IN_WORK}')">В работу</button>` : ''}
                            ${order.status === Status.IN_WORK ? `<button class="btn btn-outline-success" onclick="updateStatus('${order.id}', '${Status.DONE}')">Завершить</button>` : ''}
                            ${order.status !== Status.DONE ? `<button class="btn btn-outline-secondary" onclick="updateStatus('${order.id}', '${Status.NEW}')">↩</button>` : ''}
                            <button class="btn btn-outline-danger" onclick="deleteOrder('${order.id}')">Удалить</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

function updateActiveCounter() {
    const active = orders.filter(o => o.status === Status.NEW || o.status === Status.IN_WORK).length;
    activeCountSpan.textContent = active;
}

function generateId() {
    return Date.now() + '-' + Math.random().toString(36).substr(2, 9);
}

form.addEventListener('submit', function(e) {
    e.preventDefault();
    const clientName = document.getElementById('clientName').value.trim();
    const clientPhone = document.getElementById('clientPhone').value.trim();
    const service = document.getElementById('serviceSelect').value;
    if (!clientName || !clientPhone || !service) {
        alert('Заполните все поля!');
        return;
    }
    orders.push({
        id: generateId(),
        clientName,
        clientPhone,
        service,
        status: Status.NEW,
        createdAt: new Date().toISOString()
    });
    saveAndRender();
    form.reset();
});

window.updateStatus = function(orderId, newStatus) {
    const order = orders.find(o => o.id === orderId);
    if (order) { order.status = newStatus; saveAndRender(); }
};

window.deleteOrder = function(orderId) {
    if (confirm('Удалить заявку?')) {
        orders = orders.filter(o => o.id !== orderId);
        saveAndRender();
    }
};

renderOrders();
updateActiveCounter();