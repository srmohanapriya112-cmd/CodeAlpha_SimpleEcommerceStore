
let cartCount = 0;
let totalPrice = 0;

// Load products from MySQL
fetch('/products')
    .then(response => {
        if (!response.ok) {
            throw new Error('Unable to fetch products');
        }
        return response.json();
    })
    .then(products => {
        const productsDiv = document.getElementById('products');
        productsDiv.innerHTML = '';

        products.forEach(product => {
            const productDiv = document.createElement('div');
            productDiv.className = 'product';

            productDiv.innerHTML = `
                <h3>${product.name}</h3>
                <p>Price: ₹${product.price}</p>
                <button>Add to Cart</button>
            `;

            const button = productDiv.querySelector('button');

            button.addEventListener('click', function() {
                cartCount++;
                totalPrice += Number(product.price);

                document.getElementById('cart-count').innerText = cartCount;
                document.getElementById('total-price').innerText = totalPrice;

                alert('Product added to cart!');
            });

            productsDiv.appendChild(productDiv);
        });
    })
    .catch(error => {
        document.getElementById('products').innerText =
            'Unable to load products';
        console.log(error);
    });

// Place Order
function placeOrder() {

    const customerName =
        document.getElementById('customer-name').value;

    const address =
        document.getElementById('address').value;

    const phone =
        document.getElementById('phone').value;

    if (!customerName || !address || !phone) {
        alert('Please fill all details!');
        return;
    }

    if (cartCount === 0) {
        alert('Your cart is empty!');
        return;
    }

    const order = {
        customer_name: customerName,
        address: address,
        phone: phone,
        total_price: totalPrice
    };

    fetch('/place-order', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(order)
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            alert('Order placed successfully!');

            cartCount = 0;
            totalPrice = 0;

            document.getElementById('cart-count').innerText = 0;
            document.getElementById('total-price').innerText = 0;

            document.getElementById('customer-name').value = '';
            document.getElementById('address').value = '';
            document.getElementById('phone').value = '';
        } else {
            alert('Order failed!');
        }
    })
    .catch(error => {
        console.log(error);
        alert('Unable to place order!');
    });
}
