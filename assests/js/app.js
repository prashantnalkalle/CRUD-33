const cl = console.log;
const title = document.getElementById('title')
const completed = document.getElementById('completed')
const userId = document.getElementById('userId')
const Addtodo = document.getElementById('Addtodo')
const Updatetodo = document.getElementById('Updatetodo')
const spinner = document.getElementById('spinner')
const inputform = document.getElementById('inputform')



let todoArr =[]

let base_url =`https://crud-b-21-default-rtdb.asia-southeast1.firebasedatabase.app`

function snackbar(msg,icon){
    swal.fire({
        title : msg,
        icon : icon,
        timer : 3000
    })
}

function getconfirmation(msg){
    return    Swal.fire({
    title: msg,
    text: "You won't be able to revert this!",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#3085d6",
    cancelButtonColor: "#d33",
    confirmButtonText: "Yes, delete it!"
    })
}

function setIcon(res){
    if(res.toString() == 'true'){
        return `<i class="fa-solid fa-circle-check fa-2x text-success"></i>`
    }else{
        return `<i class="fa-solid fa-circle-xmark fa-2x text-danger"></i>`
    }
}


function gettodo(){
    spinner.classList.remove('d-none')

    let post_url =`${base_url}/todos.json`
    fetch(post_url,{
        method : "GET",
        body : null,
        headers :{
            "Content-Type" : "Application/json",
            Auth : "Tokenjs"
        }
    })
    .then((res)=>{
        return res.json()
    })
    .then((data)=>{
        for (const key in data) {
            todoArr.unshift({...data[key],id:key})

            createRows(todoArr)
        }
    })
    .catch((err) =>{
        snackbar(err,'error')
    })
    .finally(()=>{
        spinner.classList.add('d-none')
    })
}
gettodo()

function createRows(arr){
    let result=``
    arr.forEach((ele,i) => {
        result +=`<tr id=${ele.id}>
					<td>${arr.length - i}</td>
					<td>${ele.title}</td>
					<td>${setIcon(ele.completed)}</td>
					<td><i class="fa-solid fa-pen-to-square fa-2x text-success" role="button" onclick="OnEdit('${ele.id}')"></i></td>
					<td><i class="fa-solid fa-trash fa-2x text-danger" role="button" onclick="OnRemove('${ele.id}')"></i></td>
				</tr>`
    });
    const todocontainer = document.getElementById('todocontainer')
    todocontainer.innerHTML = result

}

function onsubmithandl(ele){
    spinner.classList.remove('d-none')

    ele.preventDefault()
    let newtodo ={
        title : title.value,
        completed :  completed.value,
        userId : userId.value
    }
    todoArr.unshift(newtodo)
    let post_url = `${base_url}/todos.json`
    fetch(post_url,{
        method : "POST",
        body : JSON.stringify(newtodo),
        headers : {
            "Content-Type" : "Application/json",
            Auth  : "Tokenjs"
        }
    })
    .then ((res)=>{
        return res.json()
    })
    .then((data)=>{
        newtodo.id = data.name
        createNewRow(newtodo)
    })
    .catch((err)=>{
        snackbar(err,'error')
    })
    .finally(()=>{
        spinner.classList.add('d-none')
    })
}
function createNewRow(res){
    let tr = document.createElement('tr')
    tr.id = res.id
    tr.innerHTML = `<td>${todoArr.length}</td>
					<td>${res.title}</td>
					<td>${setIcon(res.completed)}</td>
					<td><i class="fa-solid fa-pen-to-square fa-2x text-success" role="button" onclick="OnEdit('${res.id}')"></i></td>
					<td><i class="fa-solid fa-trash fa-2x text-danger" role="button" onclick="OnRemove('${res.id}')"></i></td>
				`
    const todocontainer = document.getElementById('todocontainer')
    todocontainer.prepend(tr)
    inputform.reset()
    snackbar(`The New Todo With Id ${res.id} Is Added Successfully!!`,'success')
}
function OnEdit(id){
    spinner.classList.remove('d-none')

    let editId = id
    localStorage.setItem('EditId',editId)
    let editUrl = `${base_url}/todos/${editId}.json`

    fetch(editUrl,{
        method : "GET",
        body : null,
        headers :{
            "Content-Type" : "Application/json",
            Auth : "Tokenjs"
        }
    })
    .then((res) =>{
        return res.json()
    })
    .then ((data)=>{
        patchdata(data)
    })
    .catch((err)=>{
        snackbar(err,'error')
    })
    .finally(()=>{
        spinner.classList.add('d-none')
    })
}
function patchdata(res){
    title.value = res.title
    completed.value = res.completed
    userId.value = res.userId

    Addtodo.classList.add('d-none')
    Updatetodo.classList.remove('d-none')

    inputform.scrollIntoView({
        behavior : 'smooth',
        block :'start'
    })

}
function onupdatehandl(){
    spinner.classList.remove('d-none')

    let updateId = localStorage.getItem('EditId')

    let updateUrl = `${base_url}/todos/${updateId}.json`

    let updateObj= {
        title : title.value,
        completed : completed.value,
        userId : userId.value,
        id : updateId
    }

    fetch(updateUrl,{
        method :'PUT',
        body : JSON.stringify(updateObj),
        headers :{
            "Content-Type" :"Application/js",
            Auth :"Token/js"
        }
    })
    .then((res)=>{
        return res.json()
    })
    .then((data)=>{
        udpateONUI(data)
    })
    .catch((err)=>{
        snackbar(err,'error')
    })
    .finally(()=>{
        spinner.classList.add('d-none')
    })
}
function udpateONUI(res){
    let tr = document.getElementById(res.id).children
    tr[1].innerHTML = res.title
    tr[2].innerHTML = setIcon(res.completed)
    
    Addtodo.classList.remove('d-none')
    Updatetodo.classList.add('d-none')

    inputform.reset()
    snackbar(`The Todo Item with Id ${res.id} Is Updated Successfully!!`,'success')

    let row = document.getElementById(res.id)

    row.scrollIntoView({
        behavior : 'smooth',
        block :'center'
    })

    row.classList.add('highlight')

    setTimeout(() => {
        row.classList.remove('highlight')
    }, 4000);

}

function OnRemove(id){

    let removeId = id

    getconfirmation(`Are You Sure You want to Remove Todo with Id ${removeId}?`)
    .then((result) => {
        if (result.isConfirmed){
            let removeUrl = `${base_url}/todos/${removeId}.json`

            fetch(removeUrl,{
                method :'DELETE',
                body : null,
                headers :{
                    "Content-Type" : "Application/json",
                    Auth : "Token js"
                }
            })
            .then((res) =>{
                removeFromUI(removeId)
            })
            .catch((err)=>{
                snackbar(err,'error')
            })
            .finally(()=>{
                spinner.classList.add('d-none')
            })
        
        }
    })
    
}
function removeFromUI(id){
    document.getElementById(id).remove()
    snackbar(`The Todo Item with Id ${id} Is Removed!!`,'success')
    todoArr.shift()
    let alltr = document.querySelectorAll('#todocontainer tr')
    alltr.forEach((ele,i)=>{
        ele.firstElementChild.innerHTML = todoArr.length-i
    })

    inputform.scrollIntoView({
        behavior :'smooth',
        block :'start'
    })
}


inputform.addEventListener('submit',onsubmithandl)
Updatetodo.addEventListener('click',onupdatehandl)