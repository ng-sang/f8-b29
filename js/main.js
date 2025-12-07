const  BASE_URL= "http://localhost:3000";
const addUser = async (data) => {
    const dataJson = JSON.stringify(data);
    const response = await fetch(`${BASE_URL}/users`,{
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: dataJson,
    });
    console.log(response);
    
};
addUser({
    name: "Hoàng An",
    email: "a"
})