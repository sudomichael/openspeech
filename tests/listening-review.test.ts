import test from 'node:test';
import assert from 'node:assert/strict';
import { REVIEW_ENGINES, REVIEW_VERSION, validReview, shuffleEngines, reviewClip } from '../lib/listening-review';
const review = { version:REVIEW_VERSION,id:'12345678-1234-1234-1234-123456789abc',listener:'87654321-1234-1234-1234-123456789abc',script:'paragraph',relationship:'team',english:'fluent',device:'headphones',ratings:REVIEW_ENGINES.map(engine=>({engine,naturalness:4,pronunciation:3,missingWords:false,unwantedSounds:false,usable:true})) };
test('a review needs all six distinct engines and bounded explicit scores',()=>{
 assert(validReview(review));assert(!validReview({...review,ratings:review.ratings.slice(1)}));
 assert(!validReview({...review,ratings:review.ratings.map(()=>review.ratings[0])}));
 assert(!validReview({...review,ratings:review.ratings.map(r=>({...r,naturalness:0}))}));
 assert(!validReview({...review,relationship:'verified-expert'}));
});
test('blind presentation shuffles without losing engines and uses identical scripts',()=>{
 assert.deepEqual([...shuffleEngines(()=>0)].sort(),[...REVIEW_ENGINES].sort());
 assert.equal(new Set(REVIEW_ENGINES.map(e=>reviewClip(e,'paragraph').text)).size,1);
 assert.throws(()=>reviewClip('fabricated','paragraph'));
});
