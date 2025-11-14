module 0x0::tic_tac_toe{
    // use std::address::;
    // use sui::transfer;
    // use std::vector;
    // use sui::event::emit;
    // use std::unit_test::assert_eq;
    // use sui::test_utils::assert_eq;
    // use sui::transfer::transfer;
    use sui::object::uid_to_address;

    const MOVE:u8=5;
    const MOVE_X:u8=10;
    const MOVE_O:u8=15;
    // const IN_PROCESSS: bool = 
    const NOT_BEGIN: u8 = 0;
    const IN_PROCESS:u8 = 1;
    const ENDED:u8 = 2;

    #[error]
    const EInvalidTurn:vector<u8> = b"Not your turn";

    #[error]
    const EGameNotBegin:vector<u8> = b"Game hasn't begun yet";

    #[error]
    const EInvalidMove:vector<u8> = b"This move was made, choose another one";

    public struct Game has key {
        id: UID,
        x: address,
        o: address,
        turn: u64,
        moves: vector<u8>,
        state: u8,
        winner: address
    }

    public struct Trophy has key{
        id: UID,
        gameId: address,
        component: address,
        turn_number: u64
    }

    public fun new_game(ctx: &mut TxContext){
        let newGame = Game{
            id: object::new(ctx),
            x: ctx.sender(),
            o: @0x0,
            turn: 0,
            moves: vector<u8>[MOVE,MOVE,MOVE,MOVE,MOVE,MOVE,MOVE,MOVE,MOVE],
            state: NOT_BEGIN,
            winner: @0x0
        };
        // emit(GameCreatedEvent { id: newGame.id, creator: newGame.x });
        transfer::share_object(newGame);
    }

    public fun join_game(game: &mut Game, ctx: &mut TxContext){
        
        assert!(game.state == NOT_BEGIN);
        game.o = ctx.sender();
        game.state = IN_PROCESS;
    }
    public fun place_mark(game: &mut Game, m:u64, ctx: &mut TxContext,){
        assert!(game.state == IN_PROCESS, EGameNotBegin);
        assert!(ctx.sender() == current_player(game), EInvalidTurn);
        let moves_vector: vector<u8> = game.moves;
        let current_move: u8 = moves_vector[m];
        assert!(current_move == MOVE, EInvalidMove);
        if (ctx.sender() == game.x) {
            *(&mut game.moves[m]) = MOVE_X;
        }
        else if (ctx.sender() == game.o){
            *(&mut game.moves[m]) = MOVE_O;
        };
        check_winner(game, ctx);
        game.turn = game.turn + 1;
    }
    fun current_player(game: & Game):address{
        let mut _p:address = @0x0;
        if (game.turn %2 == 0) {
            _p = game.x;
        }
        else {
            _p = game.o;
        };
        _p
    }
    fun check_winner(game: &mut Game, ctx: &mut TxContext){

        let current_moves = game.moves;

        if (current_moves[0] == current_moves[1] && current_moves[1] == current_moves[2] && current_moves[0] != MOVE){
            if (current_moves[0] == MOVE_X){
                game.winner = game.x;
            }
            else {
                game.winner = game.o;
            }
        }
        else if (current_moves[3] == current_moves[4] && current_moves[4] == current_moves[5] && current_moves[3] != MOVE){
            if (current_moves[3] == MOVE_X){
                game.winner = game.x;
            }
            else {
                game.winner = game.o;
            }
        }
        else if (current_moves[6] == current_moves[7] && current_moves[7] == current_moves[8] && current_moves[6] != MOVE){
            if (current_moves[6] == MOVE_X){
                game.winner = game.x;
            }
            else {
                game.winner = game.o;
            }
        }
        else if (current_moves[0] == current_moves[3] && current_moves[3] == current_moves[6] && current_moves[0] != MOVE){
            if (current_moves[0] == MOVE_X){
                game.winner = game.x;
            }
            else {
                game.winner = game.o;
            }
        }

        else if (current_moves[1] == current_moves[4] && current_moves[4] == current_moves[7] && current_moves[1] != MOVE){
            if (current_moves[1] == MOVE_X){
                game.winner = game.x;
            }
            else {
                game.winner = game.o;
            }
        }

        else if (current_moves[2] == current_moves[5] && current_moves[5] == current_moves[8] && current_moves[2] != MOVE){
            if (current_moves[2] == MOVE_X){
                game.winner = game.x;
            }
            else {
                game.winner = game.o;
            }
        }
        else if (current_moves[0] == current_moves[4] && current_moves[4] == current_moves[8] && current_moves[0] != MOVE){
            if (current_moves[0] == MOVE_X){
                game.winner = game.x;
            }
            else {
                game.winner = game.o;
            }
        }
        else if (current_moves[2] == current_moves[4] && current_moves[4] == current_moves[6] && current_moves[2] != MOVE){
            if (current_moves[2] == MOVE_X){
                game.winner = game.x;
            }
            else {
                game.winner = game.o;
            }
        };
        if (game.winner != @0x0) {
            let mut loser = game.x;
            if(loser == game.winner) {
                loser = game.o;
            };
            game.state = ENDED;
            let newTrophy = Trophy{
                id: object::new(ctx),
                gameId: uid_to_address(&game.id),
                component: loser,
                turn_number: game.turn + 1,
            };
            transfer::transfer(newTrophy, game.winner);
        }
    }
    public fun is_ended(game: &Game):bool{
        (game.turn > 8 || game.winner != @0x0 || game.state == ENDED)
    }
}
