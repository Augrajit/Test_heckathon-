
document.addEventListener('DOMContentLoaded', function() {
    const apiUrl = 'http://localhost:3000/admin/dashboard';
    const wsUrl = 'ws://localhost:3000';

    const totalRidesEl = document.getElementById('total-rides');
    const completedRidesEl = document.getElementById('completed-rides');
    const activeRickshawsEl = document.getElementById('active-rickshaws');
    const ridesTableBody = document.querySelector('#rides-table tbody');
    const rickshawsTableBody = document.querySelector('#rickshaws-table tbody');

    function fetchData() {
        fetch(apiUrl)
            .then(response => response.json())
            .then(data => {
                updateDashboard(data);
            })
            .catch(error => console.error('Error fetching data:', error));
    }

    function updateDashboard(data) {
        totalRidesEl.textContent = data.stats.totalRides;
        completedRidesEl.textContent = data.stats.completedRides;
        activeRickshawsEl.textContent = data.rickshaws.filter(r => r.status === 'on-ride').length;

        ridesTableBody.innerHTML = '';
        data.rides.forEach(ride => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${ride._id}</td>
                <td>${ride.userId}</td>
                <td>${ride.status}</td>
                <td>${new Date(ride.requestTime).toLocaleString()}</td>
            `;
            ridesTableBody.appendChild(row);
        });

        rickshawsTableBody.innerHTML = '';
        data.rickshaws.forEach(rickshaw => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${rickshaw.rickshawId}</td>
                <td>${rickshaw.status}</td>
                <td>${rickshaw.totalPoints}</td>
            `;
            rickshawsTableBody.appendChild(row);
        });
    }

    // WebSocket connection for real-time updates
    const ws = new WebSocket(wsUrl);

    ws.onopen = () => {
        console.log('Connected to WebSocket server');
    };

    ws.onmessage = (event) => {
        console.log('Message from server: ', event.data);
        const data = JSON.parse(event.data);
        // Re-fetch data on any update
        if(data.type.startsWith('RIDE_') || data.type === 'LOCATION_UPDATE') {
            fetchData();
        }
    };

    ws.onclose = () => {
        console.log('Disconnected from WebSocket server');
    };

    // Initial data fetch
    fetchData();
});
