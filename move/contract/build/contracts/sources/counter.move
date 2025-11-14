module 0x0::counter{
    // use sui::transfer;
    public struct Counter has key{
        id: UID,
        owner: address,
        value: u64
    }
    public fun new_counter(ctx: &mut TxContext){
        let newCounter = Counter{
            id: object::new(ctx),
            owner: ctx.sender(),
            value: 0
        };
        transfer::share_object(newCounter);
    }

    public fun increment(counter: &mut Counter){
        counter.value = counter.value + 1;
    }
    public fun set_value(counter: &mut Counter, value: u64){
        counter.value = value;
    }
}