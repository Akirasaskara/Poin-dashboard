export declare enum AnswerType {
    CORRECT = "CORRECT",
    WRONG = "WRONG",
    EMPTY = "EMPTY"
}
export declare class SubmitAnswerDto {
    teamId: string;
    roundId: string;
    answerType: AnswerType;
}
