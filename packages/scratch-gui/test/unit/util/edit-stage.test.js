import editStage from '../../../src/lib/edit-stage';

const makeTarget = (id, isStage, blocks = {}) => ({
    id,
    isStage,
    isOriginal: true,
    blocks: {
        _blocks: blocks,
        getScripts: () => Object.keys(blocks).filter(blockId => blocks[blockId].topLevel),
        deleteBlock: jest.fn()
    }
});

const makeVM = targets => ({
    runtime: {
        targets,
        getTargetForStage: () => targets.find(target => target.isStage)
    },
    shareBlocksToTarget: jest.fn(() => Promise.resolve()),
    setEditingTarget: jest.fn()
});

describe('editStage', () => {
    test('moves each sprite\'s scripts onto the stage, then edits the stage', async () => {
        const blocks = {
            hat: {id: 'hat', topLevel: true, next: 'motor'},
            motor: {id: 'motor', topLevel: false}
        };
        const stage = makeTarget('stage', true);
        const sprite = makeTarget('sprite', false, blocks);
        const vm = makeVM([stage, sprite]);

        await editStage(vm);

        expect(vm.shareBlocksToTarget).toHaveBeenCalledWith(Object.values(blocks), 'stage', 'sprite');
        expect(sprite.blocks.deleteBlock.mock.calls).toEqual([['hat']]);
        expect(vm.setEditingTarget).toHaveBeenCalledWith('stage');
    });

    test('leaves sprites without scripts alone', async () => {
        const vm = makeVM([makeTarget('stage', true), makeTarget('sprite', false)]);

        await editStage(vm);

        expect(vm.shareBlocksToTarget).not.toHaveBeenCalled();
        expect(vm.setEditingTarget).toHaveBeenCalledWith('stage');
    });
});
