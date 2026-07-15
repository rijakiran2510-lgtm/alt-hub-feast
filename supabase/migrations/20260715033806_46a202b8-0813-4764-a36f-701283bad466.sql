
DELETE FROM public.order_items;
DELETE FROM public.orders;
DELETE FROM public.products;

INSERT INTO public.products (name, description, price, category, is_available) VALUES
-- Signature Pizzas (Regular 10")
('Chicken Tikka Pizza', 'Signature pizza, regular 10". Also available Small/Large/XL.', 1220, 'Pizzas', true),
('Cheese Crust Pizza', 'Signature pizza, regular 10".', 1220, 'Pizzas', true),
('Chicken Fajita Pizza', 'Signature pizza, regular 10".', 1220, 'Pizzas', true),
('Half & Half Pizza', 'Two flavours on one, regular 10".', 1220, 'Pizzas', true),
('Behari Kabab Pizza', 'Signature pizza, regular 10".', 1220, 'Pizzas', true),
('Chicken Supreme Pizza', 'Signature pizza, regular 10".', 1220, 'Pizzas', true),
('Cheese Lover Pizza', 'Signature pizza, regular 10".', 1220, 'Pizzas', true),
('Veggie Lover Pizza', 'Signature pizza, regular 10".', 1220, 'Pizzas', true),
('Royale Crown Pizza (Premium Crust)', 'Regular 10" premium crust. Large 1990, XL 2790.', 1399, 'Pizzas', true),

-- Burgers
('ALT Chicken Burger', 'The house classic.', 550, 'Burgers', true),
('Kohinoor Grilled Burger', 'Grilled chicken with signature sauce.', 690, 'Burgers', true),
('Sando Original Burger', 'Crispy sando style burger.', 750, 'Burgers', true),
('Nashville Hot Burger', 'Spicy Nashville-style.', 799, 'Burgers', true),
('Smash Oklahoma Burger', 'Smash beef patty, Oklahoma-style.', 890, 'Burgers', true),
('New York Double Beef Burger', 'Double beef patties, NYC diner style.', 1050, 'Burgers', true),

-- Sides & Appetizers
('Loaded Fries', 'Fries loaded with our signature toppings.', 599, 'Sides & Appetizers', true),
('Tender Fries', 'Fries with chicken tenders.', 830, 'Sides & Appetizers', true),
('Pizza Paratha', 'Paratha topped like a pizza.', 540, 'Sides & Appetizers', true),
('Roll Paratha Zinger', 'Zinger roll paratha.', 410, 'Sides & Appetizers', true),
('Wings (Buffalo/Crispy) 6pcs', '6 wings, buffalo or crispy.', 550, 'Sides & Appetizers', true),
('Chicken Cheese Balls 4pcs', '4 crispy chicken cheese balls.', 400, 'Sides & Appetizers', true),
('Chicken Tender 3pcs', '3 tender fillet strips.', 550, 'Sides & Appetizers', true),
('Behari Rolls', 'Spiced behari kabab roll.', 510, 'Sides & Appetizers', true),
('Creamy Kabab Rolls', 'Kabab roll with creamy sauce.', 550, 'Sides & Appetizers', true),
('Pasta Creamy', 'Creamy chicken pasta.', 660, 'Sides & Appetizers', true),
('Crunchy Pasta', 'Crunchy chicken pasta.', 800, 'Sides & Appetizers', true),
('Sandwich', 'Toasted club sandwich.', 450, 'Sides & Appetizers', true),
('Nuggets 6pcs', '6 crispy nuggets.', 450, 'Sides & Appetizers', true),

-- Dips (Rs. 85 each)
('Signature Sauce', 'House signature dip.', 85, 'Dips', true),
('Garlic Confi Aioli', 'Roasted garlic aioli.', 85, 'Dips', true),
('Hot Sauce', 'Fiery hot dip.', 85, 'Dips', true),
('Buffalo', 'Buffalo dip.', 85, 'Dips', true),
('Ranch Mayo', 'Ranch mayo dip.', 85, 'Dips', true),

-- Kids Menu
('Kids Meal', 'Plain fries + juice + 2 chicken cheese balls.', 520, 'Kids Menu', true),

-- Make it a Meal
('Fries + Drink Combo', 'Add fries and a drink to any item.', 390, 'Meals', true),

-- Add Ons
('Extra Patty', 'Add an extra patty.', 320, 'Add Ons', true),
('Pickles', 'Add pickles.', 50, 'Add Ons', true),
('Olives', 'Add olives.', 50, 'Add Ons', true),
('Jalapenos', 'Add jalapenos.', 70, 'Add Ons', true),
('American Cheese', 'Add American cheese slice.', 120, 'Add Ons', true),
('Mozzarella Cheese', 'Add mozzarella cheese.', 140, 'Add Ons', true),

-- Beverages
('Soft Drink', 'Regular soft drink.', 95, 'Beverages', true),
('Oreo Shake', 'Cookies & cream shake.', 450, 'Beverages', true),
('Chocolate Shake', 'Rich chocolate shake.', 450, 'Beverages', true),
('Mint Lemonade', 'Refreshing mint lemonade.', 350, 'Beverages', true),
('Fresh Lime', 'Fresh lime soda.', 260, 'Beverages', true),
('Vanilla Shake', 'Classic vanilla shake.', 450, 'Beverages', true),
('1.0 Ltr Drink', '1 litre soft drink bottle.', 200, 'Beverages', true),
('1.5 Ltr Drink', '1.5 litre soft drink bottle.', 240, 'Beverages', true);
