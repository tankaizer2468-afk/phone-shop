
// Mock Store with updated schema

global.phoneStore = global.phoneStore || [
    {
        id: '1',
        type: 'ios',
        name: 'iPhone 13 Pro',
        price: 35000,
        storage: '128GB',
        batteryHealth: '100%',
        color: 'Sierra Blue',
        issues: 'None',
        description: 'Comes with box and cable. Factory unlocked.',
        imageUrl: 'https://images.unsplash.com/photo-1632661674596-df8be070a5c5?auto=format&fit=crop&q=80&w=800',
        sold: false,
        createdAt: new Date().toISOString(),
    },
    {
        id: '2',
        type: 'android',
        name: 'Samsung Galaxy S23',
        price: 32000,
        storage: '256GB',
        ram: '8GB',
        color: 'Phantom Black',
        issues: 'Minor scratches on bezel',
        description: 'Unit only. NTC approved.',
        imageUrl: 'https://images.unsplash.com/photo-1610945415295-d96bf067153c?auto=format&fit=crop&q=80&w=800',
        sold: false,
        createdAt: new Date().toISOString(),
    }
];

export async function getPhones() {
    return global.phoneStore;
}

export async function getPhoneById(id) {
    return global.phoneStore.find(p => p.id === id);
}

export async function addPhone(phone) {
    const newPhone = {
        ...phone,
        id: Math.random().toString(36).substring(7),
        sold: false,
        createdAt: new Date().toISOString(),
    };
    global.phoneStore.unshift(newPhone);
    return newPhone;
}

export async function markAsSold(id) {
    const phone = global.phoneStore.find(p => p.id === id);
    if (phone) {
        phone.sold = true;
    }
    return phone;
}

// Update a phone
export async function updatePhone(id, updates) {
    const index = global.phoneStore.findIndex(p => p.id === id);
    if (index !== -1) {
        global.phoneStore[index] = { ...global.phoneStore[index], ...updates };
        return global.phoneStore[index];
    }
    return null;
}

// Delete a phone
export async function deletePhone(id) {
    global.phoneStore = global.phoneStore.filter(p => p.id !== id);
    return true;
}

// USERS STORE
if (!global.userStore) {
    global.userStore = [
        {
            id: 'default-admin',
            name: 'Admin User',
            email: 'admin@admin.com',
            password: 'admin',
            role: 'admin'
        }
    ];
}

export async function createUser(user) {
    const newUser = { ...user, id: (user.id || Date.now().toString()), role: user.role || 'user' };
    global.userStore.push(newUser);
    return newUser;
}

export async function restoreUser(user) {
    const existing = global.userStore.find(u => u.id === user.id);
    if (!existing) {
        global.userStore.push(user);
        return user;
    }
    return existing;
}

export async function getUserByEmail(email) {
    return global.userStore.find(u => u.email === email);
}

export async function getUserById(id) {
    return global.userStore.find(u => u.id === id);
}

export async function updateUser(id, updates) {
    const index = global.userStore.findIndex(u => u.id === id);
    if (index !== -1) {
        global.userStore[index] = { ...global.userStore[index], ...updates };
        return global.userStore[index];
    }
    return null;
}

// ORDERS STORE
if (!global.orderStore) {
    global.orderStore = [];
}

export async function createOrder(order) {
    const newOrder = { ...order, id: Date.now().toString(), date: new Date().toISOString() };
    global.orderStore.push(newOrder);
    return newOrder;
}

export async function getUserOrders(userId) {
    return global.orderStore.filter(o => o.userId === userId);
}

export async function getAllOrders() {
    return global.orderStore;
}

export async function updateOrder(id, updates) {
    const index = global.orderStore.findIndex(o => o.id === id);
    if (index !== -1) {
        global.orderStore[index] = { ...global.orderStore[index], ...updates };
        return global.orderStore[index];
    }
    return null;
}
