const API_URL = 'https://vortex-audio-2ea62.containers.snapdeploy.app';

// Демо-данные (потом заменим на запрос к серверу)
const demoData = {
    songs: [
            { name: 'Сава', value: 154, avatar: 'default-avatar.png' },
                    { name: 'Семён', value: 87, avatar: 'default-avatar.png' },
                            { name: 'Даня', value: 42, avatar: 'default-avatar.png' },
                                    { name: 'Даша', value: 12, avatar: 'default-avatar.png' }
                                        ],
                                            bought: [
                                                    { name: 'Семён', value: 500, avatar: 'default-avatar.png' },
                                                            { name: 'Сава', value: 100, avatar: 'default-avatar.png' },
                                                                    { name: 'Даня', value: 50, avatar: 'default-avatar.png' }
                                                                        ],
                                                                            spent: [
                                                                                    { name: 'Сава', value: 450, avatar: 'default-avatar.png' },
                                                                                            { name: 'Семён', value: 200, avatar: 'default-avatar.png' }
                                                                                                ],
                                                                                                    claps: [
                                                                                                            { name: 'Даня', value: 1000, avatar: 'default-avatar.png' },
                                                                                                                    { name: 'Сава', value: 100, avatar: 'default-avatar.png' }
                                                                                                                        ],
                                                                                                                            puks: [
                                                                                                                                    { name: 'Сава', value: 666, avatar: 'default-avatar.png' },
                                                                                                                                            { name: 'Семён', value: 13, avatar: 'default-avatar.png' }
                                                                                                                                                ]
                                                                                                                                                };

                                                                                                                                                let currentCategory = 'songs';

                                                                                                                                                function renderLeaders(category) {
                                                                                                                                                    const container = document.getElementById('lbContainer');
                                                                                                                                                        const data = demoData[category] || [];
                                                                                                                                                            
                                                                                                                                                                if (data.length === 0) {
                                                                                                                                                                        container.innerHTML = '<div class="lb-loading">Пока нет данных в этой категории</div>';
                                                                                                                                                                                return;
                                                                                                                                                                                    }

                                                                                                                                                                                        container.innerHTML = data.map((user, index) => `
                                                                                                                                                                                                <div class="leader-card" style="animation-delay: ${index * 0.1}s;">
                                                                                                                                                                                                            <div class="leader-rank">#${index + 1}</div>
                                                                                                                                                                                                                        <img class="leader-avatar" src="${user.avatar}" alt="${user.name}">
                                                                                                                                                                                                                                    <div class="leader-info">
                                                                                                                                                                                                                                                    <div class="leader-name">${user.name}</div>
                                                                                                                                                                                                                                                                    <div class="leader-stats">${category === 'songs' ? 'проверено песен' : category === 'bought' ? 'куплено нот' : category === 'spent' ? 'потрачено нот' : category === 'claps' ? 'похлопано' : 'пукнуто'}</div>
                                                                                                                                                                                                                                                                                </div>
                                                                                                                                                                                                                                                                                            <div class="leader-value">${user.value}</div>
                                                                                                                                                                                                                                                                                                    </div>
                                                                                                                                                                                                                                                                                                        `).join('');
                                                                                                                                                                                                                                                                                                        }

                                                                                                                                                                                                                                                                                                        // Переключение вкладок
                                                                                                                                                                                                                                                                                                        document.querySelectorAll('.lb-tab').forEach(tab => {
                                                                                                                                                                                                                                                                                                            tab.addEventListener('click', (e) => {
                                                                                                                                                                                                                                                                                                                    document.querySelectorAll('.lb-tab').forEach(t => t.classList.remove('active'));
                                                                                                                                                                                                                                                                                                                            e.target.classList.add('active');
                                                                                                                                                                                                                                                                                                                                    currentCategory = e.target.dataset.category;
                                                                                                                                                                                                                                                                                                                                            renderLeaders(currentCategory);
                                                                                                                                                                                                                                                                                                                                                });
                                                                                                                                                                                                                                                                                                                                                });

                                                                                                                                                                                                                                                                                                                                                // Запуск
                                                                                                                                                                                                                                                                                                                                                renderLeaders('songs');