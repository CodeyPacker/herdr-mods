public static Dictionary<string, int> CountVotes(List<string> votes)
{
    var votesByCandidate = new Dictionary<string, int>();
    foreach (string candidateName in votes)
    {
        votesByCandidate.TryGetValue(candidateName, out int current);
        votesByCandidate[candidateName] = current + 1;
    }
    return votesByCandidate;
}
