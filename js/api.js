// Global variables are defined in main.js

function makeRequest(action, data, callback) {
    console.log(`%c[API Request] → ${action}`, 'color: #007bff; font-weight: bold;', data);

    const xhr = new XMLHttpRequest();
    xhr.open('POST', 'server.php', true);
    xhr.setRequestHeader('Content-Type', 'application/x-www-form-urlencoded');
    
    xhr.onreadystatechange = function() {
        if (xhr.readyState === 4) {
            if (xhr.status === 200) {
                try {
                    const response = JSON.parse(xhr.responseText);
                    console.log(`%c[API Response] ← ${action}`, 'color: #28a745; font-weight: bold;', response);
                    callback(response);
                } catch (e) {
                    console.error('Error parsing JSON response:', e);
                    console.log('Server response:', xhr.responseText);
                    callback({success: false, message: 'Invalid JSON response from server.'});
                }
            } else {
                console.error('Request failed with status:', xhr.status);
                callback({success: false, message: `Server returned status ${xhr.status}`});
            }
        }
    };
    
    let params = 'action=' + action;
    for (let key in data) {
        params += '&' + key + '=' + encodeURIComponent(data[key]);
    }
    
    xhr.send(params);
}
