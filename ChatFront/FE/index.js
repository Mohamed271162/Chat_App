const baseURL = 'http://localhost:3000'
const clientIo = io(baseURL)

// ========================== Token and headers ==========================
const token = `Bearer ${localStorage.getItem("token")}`
var decoded = jwt_decode(token)
document.getElementById("userName").innerHTML = `${decoded.userName}`
const headers = {
  'Content-Type': 'application/json; charset=UTF-8',
  'authorization': token
}

// ========================== Images ==========================
let avatar = './avatar/Avatar-No-Background.png'
let meImage = avatar
let friendImage = avatar

// ========================== Save socket id ==========================
clientIo.emit("updateSocketId", { token })

// ========================== Send Message ==========================
function sendMessage(destId) {
  console.log({ destId })
  const data = {
    message: $("#messageBody").val(),
    destId,
  }

  axios({
    method: 'post',
    url: `${baseURL}/chat/`,
    data: data,
    headers
  }).then(function (response) {
    console.log({ response })
    const { message, chat } = response.data

    if (message == "Done") {
      console.log("Done")

      if (chat) {
        meImage = chat.POne?.image?.secure_url || avatar
        friendImage = chat.PTwo?.image?.secure_url || avatar
      }

      const div = document.createElement('div')
      div.className = 'me text-end p-2'
      div.dir = 'rtl'
      div.innerHTML = `
        <img class="chatImage" src="${meImage || avatar}" alt="">
        <span class="mx-2">${data.message}</span>
      `
      document.getElementById('messageList').appendChild(div)
      $(".noResult").hide()
      $("#messageBody").val('')

    } else {
      alert("Failed to send this message please check your connection")
    }
  }).catch(function (error) {
    console.log(error)
  })
}

// ========================== Receive Message ==========================
clientIo.on("receiveMessage", (message) => {
  const div = document.createElement('div')
  div.className = 'myFriend p-2'
  div.dir = 'ltr'
  div.innerHTML = `
    <img class="chatImage" src="${friendImage || avatar}" alt="">
    <span class="mx-2">${message}</span>
  `
  document.getElementById('messageList').appendChild(div)
})

// ========================== Show chat conversation ==========================
function showData(chat) {
  document.getElementById('messageList').innerHTML = ''

  if (chat?.messages?.length) {
    $(".noResult").hide()

    for (const message of chat.messages) {
      // تحقق آمن من وجود from
      const fromId = message.from || message.From
      const isMe = fromId && fromId.toString() === decoded.id.toString()

      const div = document.createElement('div')
      div.className = isMe ? 'me text-end p-2' : 'myFriend p-2'
      div.dir = isMe ? 'rtl' : 'ltr'
      div.innerHTML = `
        <img class="chatImage" src="${isMe ? (meImage || avatar) : (friendImage || avatar)}" alt="">
        <span class="mx-2">${message.message}</span>
      `
      document.getElementById('messageList').appendChild(div)
    }

  } else {
    const div = document.createElement('div')
    div.className = 'noResult text-center p-2'
    div.dir = 'ltr'
    div.innerHTML = `<span class="mx-2">Say Hi to start the conversation.</span>`
    document.getElementById('messageList').appendChild(div)
  }
}

// ========================== Get chat between 2 users ==========================
function displayChatUser(userId) {
  console.log({ userId })
  axios({
    method: 'get',
    url: `${baseURL}/chat/ovo/${userId}`,
    headers
  }).then(function (response) {
    const { chat } = response.data
    console.log(chat)

    if (chat) {
      if (chat.POne?._id?.toString() == decoded.id.toString()) {
        meImage = chat.POne?.image?.secure_url || avatar
        friendImage = chat.PTwo?.image?.secure_url || avatar
      } else {
        friendImage = chat.POne?.image?.secure_url || avatar
        meImage = chat.PTwo?.image?.secure_url || avatar
      }

      showData(chat)
    } else {
      showData(0)
    }

    document.getElementById("sendMessage").setAttribute("onclick", `sendMessage('${userId}')`)

  }).catch(function (error) {
    console.log(error)
  })
}

// ========================== Show Users list ==========================
function getUsersData() {
  axios({
    method: 'get',
    url: `${baseURL}/auth/list`,
    headers
  }).then(function (response) {
    console.log({ D: response.data })
    const { users } = response.data
    showUsersData(users)
  }).catch(function (error) {
    console.log(error)
  })
}

function showUsersData(users = []) {
  let cartonna = ``
  for (let i = 0; i < users.length; i++) {
    cartonna += `
      <div onclick="displayChatUser('${users[i]._id}')" class="chatUser my-2">
        <img class="chatImage" src="${users[i].image?.secure_url || avatar}" alt="">
        <span class="ps-2">${users[i].userName}</span>
      </div>
    `
  }

  document.getElementById('chatUsers').innerHTML = cartonna
}

getUsersData()
