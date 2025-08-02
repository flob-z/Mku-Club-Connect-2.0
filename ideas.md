# Club recommendation system for first year student
### Components:
- Home page
- Recommendation page with Search and filtering
- Club page
- Admin page
- Create club page
- Sign up page
- Login page

### Home page
- Welcome text
- description of the product
- Call to action/ buttons (1. Explore and 2. Register or login)

### Recommendation page
- Existing clubs based on user interests and popular clubs
- Search box at the top for searching through the clubs

### Club page
- Club basic info
- Ability to join club
- Admin anouncements from the club admin

### Admin page
- Managed clubs
- Club members for each club
- Ability to remove members from a club
- Ability to add anouncements for each club

### Create club page    
- TODO: Check data types from DB

### Sign up page
- Basic username and password authentication
- Ability to check for existing username
- Ability to add new users

### Login page
- Checking for user's existence
- Checking for user's credentials (username and password)
- Ability to redirect after login


### Club data type:
1. id Primary	number
2. name	string
3. description	string
4. category	string
5. tags        array(string)
6. image_url	string
7. admin_username  string
8. members     array(string)
9. announcements   array(string)
10. rating      number

### Technical implementation
- HTML, CSS, and Javascript
- Use local storage for everything data persistence and fetching
