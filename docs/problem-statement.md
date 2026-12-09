# Problem Statement – Campus Cart

> One page maximum. Due end of Session 1 (M0). Commit as `docs/problem-statement.md`.
> Replace the sample team details and product name with your own before submitting.

## Team

| Name              | Student ID | Starting role          |
| ----------------- | ---------- | ---------------------- |
| Nguyễn Nhật Quang | DE190163   | Product/Spec owner     |
| Châu Anh Đức      |            | Tech lead              |
| Phạm Tấn Hải      |            | QA/Test lead           |
| Nguyễn Thanh Quân | DE190438   | Security & DevOps lead |

## 1. Who is the user?

Students living in university dormitories who move in and out every semester and need
to buy or get rid of cheap, useful items: textbooks, headphones, desk lamps, fans,
mini fridges and furniture.

## 2. What is their pain?

Today they post in group chats and on social feeds. Messages get buried within hours,
there is no price or category to scan, and buyers have to ask "is this still available?"
on every old post. Sellers relist the same item again and again. A quick check of our
own dorm chat found 14 "still available?" replies on one week-old post.

## 3. Proposed solution

Campus Cart is a small web marketplace where a student can post an item with a title,
price, category and status, and browse everything currently for sale in one searchable
list. Listings can be marked available, reserved or sold, edited, and deleted when the
item is gone.

## 4. Why now / why us?

The pain repeats every semester, the scope fits seven weeks of part-time work, and the
data model is small enough to build well. The same app could grow into a verified
student marketplace for EXE101.

## 5. First guess at the main user flow

1. Open Campus Cart and scan the listings.
2. Search by keyword or filter by category.
3. Post an item with a title, price and category.
4. Edit the listing if the price changes, or mark it reserved/sold.
5. Delete the listing once the item is gone.

## 6. Risks and open questions

- Without accounts, anyone can edit or delete a listing. Is login required before Demo Day?
- Photos make a marketplace usable. Can we add one image per listing within the free tier?
- Will students actually switch from the dorm chat? We should ask 5 students in Session 2.
