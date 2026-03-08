$(document).ready(function () {
  $(".toggle").click(function () {
    $(".panel-left").show();
  });
  $(".close").click(function () {
    $(".panel-left").hide();
  });

  $(".toggler").click(function () {
    $(".chatbot-left").css("display","flex");
  });
  $(".toggler-close").click(function () {
    $(".chatbot-left").css("display","none");
  });


  $("#startButton").click(function () {
    $("#startButton").css("display","none");
    $("#stopButton").css("display","block");
    $("#pauseButton").css("display","flex");
    $("#resumeButton").css("display","none");
    $("#playButton").css("display","block");
    $("#timer").css("display","block");
    // $("#audioPlayert").css("display","block");
    $(".send-msg").css("display","none");
    $(".dots").css("display","flex");
  });
  $("#pauseButton").click(function () {
    $("#resumeButton").css("display","flex");
    $("#pauseButton").css("display","none");
  });
  $("#resumeButton").click(function () {
    $("#resumeButton").css("display","none");
    $("#pauseButton").css("display","flex");
  });
  $(".send-voice").click(function () {
    $("#startButton").css("display","block");
    // $("#stopButton").css("display","none");
    $("#pauseButton").css("display","none");
    $("#resumeButton").css("display","none");
    $("#playButton").css("display","block");
    $("#timer").css("display","none");
    // $("#audioPlayert").css("display","none");
    // $(".send-msg").css("display","none");
    $(".dots").css("display","none");
  });
  
});

let mediaStream;
let mediaRecorder;
let chunks = [];
let startTime = 0;
let pausedDuration = 0;
let isRecording = false;
let isPaused = false;
let timerInterval;
let temporaryURL;

const startButton = document.getElementById('startButton');
const pauseButton = document.getElementById('pauseButton');
const resumeButton = document.getElementById('resumeButton');
const stopButton = document.getElementById('stopButton');
const timer = document.getElementById('timer');
const audioPlayert = document.getElementById('audioPlayert');

function updateTimer() {
  const currentTime = Date.now();
  const elapsedTime = isRecording ? currentTime - startTime + pausedDuration : pausedDuration;
  const minutes = Math.floor(elapsedTime / 60000);
  const seconds = Math.floor((elapsedTime % 60000) / 1000);
  const formattedTime =
    (minutes < 10 ? '0' : '') + minutes + ':' + (seconds < 10 ? '0' : '') + seconds;
  timer.textContent = formattedTime;
}

async function startRecording() {
  try {
    if (!isRecording) {
      mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorder = new MediaRecorder(mediaStream);

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunks.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'audio/ogg; codecs=opus' });
        chunks = [];
      
        const reader = new FileReader();
        reader.onloadend = () => {
          // Convert the audio data to base64 format
          const base64Data = reader.result.split(',')[1];
      
          // Store the base64-encoded audio data in local storage
          const existingData = localStorage.getItem('recorded_audio');
          if (existingData) {
            const audioDataArray = JSON.parse(existingData);
            if (audioDataArray === null) {
              audioDataArray = [];
            }
            audioDataArray.push(base64Data);
            localStorage.setItem('recorded_audio', JSON.stringify(audioDataArray));
          } else {
            const audioDataArray = [base64Data];
            localStorage.setItem('recorded_audio', JSON.stringify(audioDataArray));
          }
      
          temporaryURL = reader.result; // Store the temporary URL for playback within the session
          audioPlayert.src = temporaryURL;
          localStorage.setItem('temporaryAudioURL', temporaryURL);
        };
      
        reader.readAsDataURL(blob);
      };
      

      if (pausedDuration === 0) {
        startTime = Date.now();
      } else {
        startTime = Date.now() - pausedDuration;
      }

      timerInterval = setInterval(updateTimer, 1000);
      isRecording = true;
      startButton.disabled = true;
      pauseButton.disabled = false;
      stopButton.disabled = false;
      resumeButton.disabled = true; // Disable resume until recording is paused
    }

    mediaRecorder.start();
  } catch (err) {
    console.error('Error accessing the microphone:', err);
  }
}

function pauseRecording() {
  if (mediaRecorder && mediaRecorder.state === 'recording') {
    mediaRecorder.pause();
    clearInterval(timerInterval);
    isRecording = false;
    isPaused = true;
    pauseButton.disabled = true;
    resumeButton.disabled = false;
    pausedDuration += Date.now() - startTime; // Update pausedDuration to account for the time during pause
  }
}

function resumeRecording() {
  if (mediaRecorder && mediaRecorder.state === 'paused') {
    mediaRecorder.resume();
    timerInterval = setInterval(updateTimer, 1000);
    isRecording = true;
    isPaused = false;
    pauseButton.disabled = false;
    resumeButton.disabled = true;
    startTime = Date.now(); // Update startTime to the current time when resuming
  }
}

function stopRecording() {
  if (mediaRecorder && (mediaRecorder.state === 'recording' || mediaRecorder.state === 'paused')) {
    mediaRecorder.stop();
    startButton.disabled = false;
    pauseButton.disabled = true;
    resumeButton.disabled = true;
    stopButton.disabled = true;
    clearInterval(timerInterval);
    pausedDuration = 0; // Reset pausedDuration when recording is stopped
    isRecording = false;
    isPaused = false;
    timer.textContent = '00:00'; // Reset timer
  }
}

startButton.addEventListener('click', startRecording);
pauseButton.addEventListener('click', pauseRecording);
resumeButton.addEventListener('click', resumeRecording);
function fetchAudioFromLocalStorage() {
  const existingData = localStorage.getItem('recorded_audio');
  if (existingData) {
    const audioDataArray = JSON.parse(existingData);
    const audioContainer = document.getElementById('audioContainer');

    // Clear the audio container before adding audio elements
    audioContainer.innerHTML = '';

    // Check if the audioDataArray is an array before proceeding
    if (Array.isArray(audioDataArray)) {
      audioDataArray.forEach((base64Data, index) => {
        // Create a container div with class "d-flex"
        const containerDiv = document.createElement('div');
        containerDiv.classList.add('d-flex');

        // Create a div with class "user-icon"
        const userIconDiv = document.createElement('div');
        userIconDiv.classList.add('user-icon', 'me-3');

        // Create an image element within "user-icon" div
        const imgElement = document.createElement('img');
        imgElement.src = 'img/chatbot.svg';
        imgElement.alt = '';
        imgElement.classList.add('w-100');

        // Create an audio element
        const audioElement = document.createElement('audio');
        audioElement.controls = true;
        audioElement.src = `data:audio/ogg;base64,${base64Data}`;

        // Append the image element to "user-icon" div
        userIconDiv.appendChild(imgElement);

        // Append "user-icon" div and audio element to the container div
        containerDiv.appendChild(userIconDiv);
        containerDiv.appendChild(audioElement);

        // Add the container div to the main audio container
        audioContainer.appendChild(containerDiv);
      });

      console.log('Audio data fetched from local storage');
    } else {
      console.log('No valid audio data found in local storage');
    }
  } else {
    console.log('No audio data found in local storage');
  }
}

fetchAudioFromLocalStorage();
function onSaveButtonClick() {
  stopRecording();
  fetchAudioFromLocalStorage();
}


stopButton.addEventListener('click', onSaveButtonClick);

