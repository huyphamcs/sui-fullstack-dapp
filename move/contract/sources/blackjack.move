#[allow(unused_const, lint(public_random))]
module 0x0::blackjack{
    
    use sui::balance::Balance;
    use sui::sui::SUI;
    use sui::coin::{Coin, Self};
    use sui::random;
    use sui::random::RandomGenerator;

    const NOT_BEGIN:u8 = 1;
    const IN_PROCESS:u8 = 2;
    const ENDED:u8 = 3;

    const MIN_HOUSE_BALANCE:u64 = 200000000;
    const HOUSE_WIN: u64 = 4;
    const TIE:u64 = 5;
    const USER_WIN: u64 = 6;

    // Error codes
    #[error]
    const EGameNotInProgress: u64 = 100;
    #[error]
    const ENotPlayer: u64 = 101;
    #[error]
    const EGameAlreadyEnded: u64 = 102;
    #[error]
    const EInsufficientHouseBalance: u64 = 103;
    #[error]
    const EInvalidBetAmount: u64 = 104;
    #[error]
    const EInvalidGameStatus: u64 = 105;
    #[error]
    const ENotWinner:u64 = 106;
    // #[error]
    // const EInsufficientBalance:u64 = 107;

    

    public struct Game has key{
        id: UID,
        player: address,
        playerCards: vector<u8>,
        playerSum: u8,
        houseCards: vector<u8>,
        houseSum: u8,
        status: u8,
        winner: address,
        totalBalance: Balance<SUI>,
        turn: u64,
        first: address,
        drawnCards: vector<u8>, // Track all cards that have been drawn
        result: u64
    }

    public struct HouseData has key{
        id: UID,
        balance: Balance<SUI>,
        house: address,
        public_key: vector<u8>,
    }

    public struct HouseCap has key{
        id: UID,
    }

    fun init (ctx: &mut TxContext) {
        let newHouseCap = HouseCap{
            id: object::new(ctx),
        };
        transfer::transfer(newHouseCap, ctx.sender());
    }

    public fun init_house_data(
        houseCap: HouseCap,
        coin: Coin<SUI>,
        public_key: vector<u8>,
        ctx: &mut TxContext,
    ){
        let houseData = HouseData {
            id: object::new(ctx),
            balance: coin.into_balance(),
            house: ctx.sender(),
            public_key,
        };
        transfer::share_object(houseData);
        // let HouseCap{id} = houseCap;
        // object::delete(id);
        transfer::transfer(houseCap, ctx.sender());
    }

    public fun new_game(
        random: &random::Random,
        user_bet: Coin<SUI>,
        house_data: &mut HouseData,
        ctx: &mut TxContext
    ){
        assert!(house_data.balance.value() >= MIN_HOUSE_BALANCE, EInsufficientHouseBalance);
        assert!(house_data.balance.value() >= user_bet.value(), EInsufficientHouseBalance);
        let mut user_balance = user_bet.into_balance();
        let bet_amount = user_balance.value();
        assert!(bet_amount > 0, EInvalidBetAmount);
        
        let house_balance = house_data.balance.split(bet_amount);
        user_balance.join(house_balance);
        // transfer::public_transfer(user_balance, id_to_address(house_data.id));
        
        let mut generator = random::new_generator(random, ctx);
        
        // Initialize drawn cards tracker
        let mut drawn_cards = vector::empty<u8>();
        
        // Deal initial cards
        let player_card1 = draw_unique_card(&mut generator, &mut drawn_cards);
        let house_card1 = draw_unique_card(&mut generator, &mut drawn_cards);
        let player_card2 = draw_unique_card(&mut generator, &mut drawn_cards);
        let house_card2 = draw_unique_card(&mut generator, &mut drawn_cards);
        
        let mut player_cards = vector::empty<u8>();
        player_cards.push_back(player_card1);
        player_cards.push_back(player_card2);
        
        let mut house_cards = vector::empty<u8>();
        house_cards.push_back(house_card1);
        house_cards.push_back(house_card2);
        
        let player_sum = calculate_hand_value(&player_cards);
        let house_sum = calculate_hand_value(&house_cards);
        
        let mut status = IN_PROCESS;
        let mut winner = house_data.house;
        let mut result = TIE;
        // Check for immediate blackjack
        if (player_sum == 21 || house_sum == 21) {
            status = ENDED;
            if (player_sum == 21 && house_sum != 21) {
                winner = ctx.sender();
                result = USER_WIN;
            } else if (house_sum == 21 && player_sum != 21) {
                winner = house_data.house;
                result = HOUSE_WIN;
            };
            // If both have 21, it's a tie (winner remains @0x0)
        };
        
        let newGame = Game{
            id: object::new(ctx),
            player: ctx.sender(),
            playerCards: player_cards,
            playerSum: player_sum,
            houseCards: house_cards,
            houseSum: house_sum,
            status,
            winner,
            totalBalance: user_balance,
            turn: 0,
            first: ctx.sender(),
            drawnCards: drawn_cards,
            result: result,
        };
        
        transfer::share_object(newGame);
    }

    public fun hit(
        game: &mut Game,
        random: &random::Random,
        house_data: &mut HouseData,
        ctx: &mut TxContext
    ){
        assert!(game.status == IN_PROCESS, EGameNotInProgress);
        assert!(game.player == ctx.sender(), ENotPlayer);
        assert!(game.playerSum < 21, EInvalidGameStatus);
        
        let mut generator = random::new_generator(random, ctx);
        let new_card = draw_unique_card(&mut generator, &mut game.drawnCards);
        
        game.playerCards.push_back(new_card);
        game.playerSum = calculate_hand_value(&game.playerCards);
        game.turn = game.turn + 1;
        
        // Check if player busted
        if (game.playerSum > 21) {
            game.status = ENDED;
            game.winner = house_data.house; 
            game.result = HOUSE_WIN;
            // transfer::public_transfer(game.totalBalance, house_data.house);
            let house_winnings = game.totalBalance.withdraw_all();
            house_data.balance.join(house_winnings);
        };
    }

    public fun stand(
        game: &mut Game,
        random: &random::Random,
        ctx: &mut TxContext
    ){
        assert!(game.status == IN_PROCESS, EGameNotInProgress);
        assert!(game.player == ctx.sender(), ENotPlayer);
        
        let mut generator = random::new_generator(random, ctx);
        
        // House draws until 17 or higher
        while (game.houseSum < 17) {
            let new_card = draw_unique_card(&mut generator, &mut game.drawnCards);
            game.houseCards.push_back(new_card);
            game.houseSum = calculate_hand_value(&game.houseCards);
        };
        
        // Determine winner
        // let mut winner = @0x0;
        
        if (game.playerSum>21){
            
        }
        else {
            if (game.houseSum > 21) {
            // House busted, player wins
                game.winner = game.player;
                game.result = USER_WIN;
                let winnings = game.totalBalance.withdraw_all();
                let player_coin = coin::from_balance(winnings, ctx);
                transfer::public_transfer(player_coin, game.player);
            } else if (game.playerSum > game.houseSum) {
                game.winner = game.player;
                game.result = USER_WIN;
                let winnings = game.totalBalance.withdraw_all();
                let player_coin = coin::from_balance(winnings, ctx);
                transfer::public_transfer(player_coin, game.player);
            } else if (game.houseSum > game.playerSum) {
                // DO nothing
            };
        };
        
        
        game.status = ENDED;
        
        // game.winner = winner;
    }



    public fun claim_winnings(
        game: &mut Game,
        house_data: &mut HouseData,
        ctx: &mut TxContext
    ){
        assert!(game.status == ENDED, EInvalidGameStatus);
        assert!(game.player == ctx.sender(), ENotPlayer);
        assert!(game.winner == ctx.sender(), ENotWinner);
        
        let total_balance = game.totalBalance.value();
        
        if (game.result == TIE) {
            // Tie - return bet to player, return house bet to house
            let half = total_balance / 2;
            let player_balance = game.totalBalance.split(half);
            let house_balance = game.totalBalance.withdraw_all();
            
            house_data.balance.join(house_balance);
            let player_coin = coin::from_balance(player_balance, ctx);
            transfer::public_transfer(player_coin, game.player);
        } else if (game.result == USER_WIN) {
            // Player wins - get all
            let winnings = game.totalBalance.withdraw_all();
            let player_coin = coin::from_balance(winnings, ctx);
            transfer::public_transfer(player_coin, game.player);
        } else {
            // House wins - return all to house
            let house_winnings = game.totalBalance.withdraw_all();
            house_data.balance.join(house_winnings);
        };
    }

    // Helper function to draw a unique card (0-51) that hasn't been drawn yet
    fun draw_unique_card(generator: &mut RandomGenerator, drawn_cards: &mut vector<u8>): u8 {
        let mut card = random::generate_u8(generator) % 52;
        
        // Keep drawing until we get a card that hasn't been drawn
        // Max 52 attempts to prevent infinite loop
        let mut attempts = 0;
        while (drawn_cards.contains(&card) && attempts < 52) {
            card = random::generate_u8(generator) % 52;
            attempts = attempts + 1;
        };
        
        // Add card to drawn cards
        drawn_cards.push_back(card);
        card
    }

    // Helper function to calculate hand value
    fun calculate_hand_value(cards: &vector<u8>): u8 {
        let mut total: u16 = 0;
        let mut aces: u8 = 0;
        let len = cards.length();
        let mut i = 0;
        
        while (i < len) {
            let card = *cards.borrow(i);
            let rank = card % 13; // 0-12 representing A,2,3,4,5,6,7,8,9,10,J,Q,K
            
            if (rank == 0) {
                // Ace - initially count as 11
                aces = aces + 1;
                total = total + 11;
            } else if (rank >= 10) {
                // Face cards (J, Q, K)
                total = total + 10;
            } else {
                // Number cards (2-10)
                total = total + (rank as u16) + 1;
            };
            
            i = i + 1;
        };
        
        // Adjust for aces if total > 21
        while (total > 21 && aces > 0) {
            total = total - 10; // Count ace as 1 instead of 11
            aces = aces - 1;
        };
        
        (total as u8)
    }

    // View functions for testing
    public fun get_player_cards(game: &Game): vector<u8> {
        game.playerCards
    }

    public fun get_house_cards(game: &Game): vector<u8> {
        game.houseCards
    }

    public fun get_player_sum(game: &Game): u8 {
        game.playerSum
    }

    public fun get_house_sum(game: &Game): u8 {
        game.houseSum
    }

    public fun get_status(game: &Game): u8 {
        game.status
    }

    public fun get_winner(game: &Game): address {
        game.winner
    }
}