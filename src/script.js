'use strict';

// prettier-ignore
const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

const form = document.querySelector('.form');
const containerWorkouts = document.querySelector('.workouts');
const inputType = document.querySelector('.form__input--type');
const inputDistance = document.querySelector('.form__input--distance');
const inputDuration = document.querySelector('.form__input--duration');
const inputCadence = document.querySelector('.form__input--cadence');
const inputElevation = document.querySelector('.form__input--elevation');

class Workout {
    date = new Date();
    //static baseId = 0;
    clicks = 0;
    id = (Date.now() + '').slice(-10);

    constructor(coords, distance, duration) {
        this.coords = coords; // [lat, long]
        this.distance = distance; // in km
        this.duration = duration; // in min
        // this.id = Workout.baseId;
        // Workout.baseId ++;
    }

    _setDescription () {
        const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
        this.description = `${this.type[0].toUpperCase()}${this.type.slice(1)} on ${months[this.date.getMonth()]} ${this.date.getDate()}`;
    }

    click () {
        this.clicks++;
    }

}

class Running extends Workout {
    type = "running";
    
    constructor(coords, distance, duration, cadence){
        super(coords, distance, duration);
        this.cadence = cadence;
        this.calcPace();
        this._setDescription();
    }

    calcPace () {
        // min/km
        this.pace = this.duration/this.distance;
        return this.pace;
    }
}

class Cycling extends Workout {
    type = "cycling";
    
    constructor(coords, distance, duration, elevationGain){
        super(coords, distance, duration);
        this.elevationGain = elevationGain;
        this.calcSpeed();
        this._setDescription();
    }

    calcSpeed () {
        // km/hour
        this.speed = this.distance/(this.duration/60);
        return this.speed;
    }
}

////////////////////////////
// Application architecture

class App {
    
    #map;
    #mapZoomLvl = 15;
    #mapEvent;
    #workouts = new Array();

    constructor () {
        // Get user current position
        this._getPosition();

        // Get workouts from local storage
        this._getLocalStorage()

        // Event handlers
        form.addEventListener('submit', this._newWorkout.bind(this));
        inputType.addEventListener('change', this._toggleElevationField.bind(this));
        containerWorkouts.addEventListener('click', this._moveToMarker.bind(this))
    }

    _getPosition () {
        if (navigator.geolocation){
            navigator.geolocation.getCurrentPosition(this._loadMap.bind(this), function () {
                alert("Could not get user current position!");
            });
        }
    }

    _loadMap (position) {
        const coords = [position.coords.latitude, position.coords.longitude];
        this.#map = L.map('map').setView(coords, this.#mapZoomLvl);

        L.tileLayer('https://{s}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png', {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        }).addTo(this.#map);

        this.#workouts.forEach(w => {
            this._renderWorkoutMarker(w);
        });

        this.#map.on('click', this._showForm.bind(this));
    }

    _showForm (e) {
        this.#mapEvent = e;
        form.classList.remove('hidden');
        inputDistance.focus();
    }

    _hideForm () {
        //Clear input fields
        inputDistance.value = inputDuration.value = inputCadence.value = inputElevation.value = "";

        //Hide form
        form.style.display = 'none';
        form.classList.add('hidden');
        setTimeout(() => form.style.display = 'grid', 1000)
    }

    _toggleElevationField () {
        inputElevation.closest('.form__row').classList.toggle('form__row--hidden');
        inputCadence.closest('.form__row').classList.toggle('form__row--hidden');
    }

    _renderWorkoutMarker (workout) {
        L.marker(workout.coords).addTo(this.#map).bindPopup(L.popup({
            maxWidth: 250,
            minWidth: 100,
            autoClose: false,
            closeOnClick: false,
            className: `${workout.type}-popup`,
        })).setPopupContent(`${(workout.type === 'running') ? "🏃‍♂️" : "🚴‍♀️"} ${workout.description}`).openPopup();
    }

    _moveToMarker (e) {
        if (!this.#map) return;

        const workoutEl = e.target.closest('.workout');

        if (!workoutEl) return;

        const workout = this.#workouts.find(w => w.id === workoutEl.dataset.id);
        this.#map.setView(workout.coords, this.#mapZoomLvl, {
            animate: true,
            pan: {
                duration: 1
            }
        });

        workout.click();
    }

    _renderWorkout (workout) {
        // Generate HTML
        let html = `
            <li class="workout workout--${workout.type}" data-id="${workout.id}">
                <h2 class="workout__title">${workout.description}</h2>
                <div class="workout__details">
                    <span class="workout__icon">${(workout.type === 'running') ? "🏃‍♂️" : "🚴‍♀️"}</span>
                    <span class="workout__value">${workout.distance}</span>
                    <span class="workout__unit">km</span>
                </div>
                <div class="workout__details">
                    <span class="workout__icon">⏱</span>
                    <span class="workout__value">${workout.duration}</span>
                    <span class="workout__unit">min</span>
                </div>
        `

        if (workout.type === "running") {
            html += `
                    <div class="workout__details">
                        <span class="workout__icon">⚡️</span>
                        <span class="workout__value">${workout.pace.toFixed(1)}</span>
                        <span class="workout__unit">min/km</span>
                    </div>
                    <div class="workout__details">
                        <span class="workout__icon">🦶🏼</span>
                        <span class="workout__value">${workout.cadence}</span>
                        <span class="workout__unit">spm</span>
                    </div>
                </li>
            `
        }

        if (workout.type === "cycling") {
            html += `
                    <div class="workout__details">
                        <span class="workout__icon">⚡️</span>
                        <span class="workout__value">${workout.speed.toFixed(1)}</span>
                        <span class="workout__unit">km/h</span>
                    </div>
                    <div class="workout__details">
                        <span class="workout__icon">⛰</span>
                        <span class="workout__value">${workout.elevationGain}</span>
                        <span class="workout__unit">m</span>
                    </div>
                </li>
            `
        }

        // Add element
        form.insertAdjacentHTML('afterend', html);

    }

    _newWorkout (e) {
        e.preventDefault();

        //Helper functions to check data validity
        const validInputs = (...inputs) => inputs.every(inp => Number.isFinite(inp));
        const positiveInputs = (...inputs) => inputs.every(inp => inp > 0);

        // Get data from form
        const type = inputType.value;
        const distance = Number(inputDistance.value);
        const duration = Number(inputDuration.value);
        const {lat, lng} = this.#mapEvent.latlng;
        let workout;

        // Create a new object
        if (type === "running") {
            const cadence = Number(inputCadence.value);
            // Check data validity
            if (!validInputs(distance, duration, cadence) || !positiveInputs(distance, duration, cadence))
                return alert("Inputs should be positive numbers");
            
            workout = new Running([lat, lng], distance, duration, cadence)
        }

        if (type == "cycling") {
            const elevation = Number(inputElevation.value);
            // Check data validity
            if (!validInputs(distance, duration, elevation) || !positiveInputs(distance, duration))
                return alert("Inputs should be positive numbers");

            workout = new Cycling([lat, lng], distance, duration, elevation);
        }

        // Add new object to the workout array
        this.#workouts.push(workout);

        // Render workout on map
        this._renderWorkoutMarker(workout);

        // Render workout on list
        this._renderWorkout(workout);

        // Hide form and clear Input Fields
        this._hideForm()

        // Save all workouts in local storage
        this._setLocalStorage()
    }

    _setLocalStorage () {
        localStorage.setItem('workouts', JSON.stringify(this.#workouts));
    }

    _getLocalStorage() {
        const data = JSON.parse(localStorage.getItem('workouts'));

        if (!data) return;

        data.forEach(w => {
            let workout;

            if (w.type === "running") {
                workout = new Running(w.coords, w.distance, w.duration, w.cadence);
            }

            if (w.type === "cycling"){
                workout = new Cycling(w.coords, w.distance, w.duration, w.elevationGain);
            }

            workout.date = w.date;
            workout.id = w.id;
            workout.clicks = w.clicks
            this.#workouts.push(workout);
        });

        this.#workouts.forEach(w => {
            this._renderWorkout(w); 
        });
    }

    reset() {
        localStorage.removeItem('workouts');
        location.reload();
    }
}

const mapty = new App();