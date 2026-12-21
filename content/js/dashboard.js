/*
   Licensed to the Apache Software Foundation (ASF) under one or more
   contributor license agreements.  See the NOTICE file distributed with
   this work for additional information regarding copyright ownership.
   The ASF licenses this file to You under the Apache License, Version 2.0
   (the "License"); you may not use this file except in compliance with
   the License.  You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.
*/
var showControllersOnly = false;
var seriesFilter = "";
var filtersOnlySampleSeries = true;

/*
 * Add header in statistics table to group metrics by category
 * format
 *
 */
function summaryTableHeader(header) {
    var newRow = header.insertRow(-1);
    newRow.className = "tablesorter-no-sort";
    var cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Requests";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 3;
    cell.innerHTML = "Executions";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 7;
    cell.innerHTML = "Response Times (ms)";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Throughput";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 2;
    cell.innerHTML = "Network (KB/sec)";
    newRow.appendChild(cell);
}

/*
 * Populates the table identified by id parameter with the specified data and
 * format
 *
 */
function createTable(table, info, formatter, defaultSorts, seriesIndex, headerCreator) {
    var tableRef = table[0];

    // Create header and populate it with data.titles array
    var header = tableRef.createTHead();

    // Call callback is available
    if(headerCreator) {
        headerCreator(header);
    }

    var newRow = header.insertRow(-1);
    for (var index = 0; index < info.titles.length; index++) {
        var cell = document.createElement('th');
        cell.innerHTML = info.titles[index];
        newRow.appendChild(cell);
    }

    var tBody;

    // Create overall body if defined
    if(info.overall){
        tBody = document.createElement('tbody');
        tBody.className = "tablesorter-no-sort";
        tableRef.appendChild(tBody);
        var newRow = tBody.insertRow(-1);
        var data = info.overall.data;
        for(var index=0;index < data.length; index++){
            var cell = newRow.insertCell(-1);
            cell.innerHTML = formatter ? formatter(index, data[index]): data[index];
        }
    }

    // Create regular body
    tBody = document.createElement('tbody');
    tableRef.appendChild(tBody);

    var regexp;
    if(seriesFilter) {
        regexp = new RegExp(seriesFilter, 'i');
    }
    // Populate body with data.items array
    for(var index=0; index < info.items.length; index++){
        var item = info.items[index];
        if((!regexp || filtersOnlySampleSeries && !info.supportsControllersDiscrimination || regexp.test(item.data[seriesIndex]))
                &&
                (!showControllersOnly || !info.supportsControllersDiscrimination || item.isController)){
            if(item.data.length > 0) {
                var newRow = tBody.insertRow(-1);
                for(var col=0; col < item.data.length; col++){
                    var cell = newRow.insertCell(-1);
                    cell.innerHTML = formatter ? formatter(col, item.data[col]) : item.data[col];
                }
            }
        }
    }

    // Add support of columns sort
    table.tablesorter({sortList : defaultSorts});
}

$(document).ready(function() {

    // Customize table sorter default options
    $.extend( $.tablesorter.defaults, {
        theme: 'blue',
        cssInfoBlock: "tablesorter-no-sort",
        widthFixed: true,
        widgets: ['zebra']
    });

    var data = {"OkPercent": 97.99537393986122, "KoPercent": 2.004626060138782};
    var dataset = [
        {
            "label" : "FAIL",
            "data" : data.KoPercent,
            "color" : "#FF6347"
        },
        {
            "label" : "PASS",
            "data" : data.OkPercent,
            "color" : "#9ACD32"
        }];
    $.plot($("#flot-requests-summary"), dataset, {
        series : {
            pie : {
                show : true,
                radius : 1,
                label : {
                    show : true,
                    radius : 3 / 4,
                    formatter : function(label, series) {
                        return '<div style="font-size:8pt;text-align:center;padding:2px;color:white;">'
                            + label
                            + '<br/>'
                            + Math.round10(series.percent, -2)
                            + '%</div>';
                    },
                    background : {
                        opacity : 0.5,
                        color : '#000'
                    }
                }
            }
        },
        legend : {
            show : true
        }
    });

    // Creates APDEX table
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.7879788639365918, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.11818181818181818, 500, 1500, "see books"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=8a106492-d0af-4bfe-b944-d1bf29b922e7"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/0f168c88-f800-4e8f-a0d2-85ebce45cc32"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/937d5741-0ec0-4340-9955-8a287ecbe794"], "isController": false}, {"data": [0.5666666666666667, 500, 1500, "deleteBook"], "isController": true}, {"data": [0.5666666666666667, 500, 1500, "https://demoqa.com/BookStore/v1/Book"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-0"], "isController": false}, {"data": [0.9736842105263158, 500, 1500, "https://demoqa.com/books?book=9781449337711-3"], "isController": false}, {"data": [0.9736842105263158, 500, 1500, "https://demoqa.com/books?book=9781449337711-2"], "isController": false}, {"data": [0.8666666666666667, 500, 1500, "goToProfile"], "isController": true}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/59020809-6c78-4395-ba8e-ab9f82e7046e"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-3"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-0"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/books?book=9781449325862-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-2"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/books?book=9781449325862-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-3"], "isController": false}, {"data": [0.7142857142857143, 500, 1500, "deleteBooks"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/2db94762-7876-4515-bab5-e4db32eb2d6c"], "isController": false}, {"data": [0.9545454545454546, 500, 1500, "https://demoqa.com/books?book=9781491950296"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/22430119-970c-424f-9c06-30bf62b9143a"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=7273460a-2fc7-4a49-893d-a5548f59996d"], "isController": false}, {"data": [0.8095238095238095, 500, 1500, "https://demoqa.com/Account/v1/Login"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-1"], "isController": false}, {"data": [0.11904761904761904, 500, 1500, "login"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/e12727ef-0eab-4325-894b-4940a9ae4d07"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=04b2d449-ef93-4d79-aab0-5d869db13b37"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/919d0bed-05da-4c53-b021-920dc0b12c09"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/books?book=9781449325862"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/a07984c5-3e32-456d-a8c1-1c9318f3402a"], "isController": false}, {"data": [0.9473684210526315, 500, 1500, "https://demoqa.com/books?book=9781449337711"], "isController": false}, {"data": [0.2777777777777778, 500, 1500, "https://demoqa.com/Account/v1/User/"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/6c31c1ce-83b9-49f0-a07a-f9a96fc5c031"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=e82b2277-0dbb-4d8b-9e27-caa959797a3f"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/fcdfcdf9-6ddb-4272-89d9-23312272a062"], "isController": false}, {"data": [0.375, 500, 1500, "register"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244"], "isController": false}, {"data": [0.9583333333333334, 500, 1500, "https://demoqa.com/books?book=9781449331818"], "isController": false}, {"data": [0.9565217391304348, 500, 1500, "https://demoqa.com/books?book=9781449365035"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=937d5741-0ec0-4340-9955-8a287ecbe794"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=0f168c88-f800-4e8f-a0d2-85ebce45cc32"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-3"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId="], "isController": false}, {"data": [0.44545454545454544, 500, 1500, "https://demoqa.com/books"], "isController": false}, {"data": [0.375, 500, 1500, "https://demoqa.com/Account/v1/User"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-2"], "isController": false}, {"data": [0.9117647058823529, 500, 1500, "https://demoqa.com/books?book=9781491904244-2"], "isController": false}, {"data": [0.9117647058823529, 500, 1500, "https://demoqa.com/books?book=9781491904244-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574"], "isController": false}, {"data": [0.6071428571428571, 500, 1500, "deleteAccount"], "isController": true}, {"data": [0.4523809523809524, 500, 1500, "https://demoqa.com/Account/v1/GenerateToken"], "isController": false}, {"data": [0.8888888888888888, 500, 1500, "https://demoqa.com/books?book=9781593277574"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/435f5c8c-9e96-41a9-8b36-198f2acb0b74"], "isController": false}, {"data": [0.3220338983050847, 500, 1500, "addBook"], "isController": true}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/8a106492-d0af-4bfe-b944-d1bf29b922e7"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books-0"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books-1"], "isController": false}, {"data": [0.4909090909090909, 500, 1500, "https://demoqa.com/books-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=2db94762-7876-4515-bab5-e4db32eb2d6c"], "isController": false}, {"data": [0.9393063583815029, 500, 1500, "https://demoqa.com/BookStore/v1/Books"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=59020809-6c78-4395-ba8e-ab9f82e7046e"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=a07984c5-3e32-456d-a8c1-1c9318f3402a"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=22430119-970c-424f-9c06-30bf62b9143a"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/04b2d449-ef93-4d79-aab0-5d869db13b37"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846"], "isController": false}, {"data": [0.9117647058823529, 500, 1500, "https://demoqa.com/books?book=9781491904244"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=e12727ef-0eab-4325-894b-4940a9ae4d07"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/eb3ab905-bcb3-45f6-bbca-5445a6ff7624"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/7273460a-2fc7-4a49-893d-a5548f59996d"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=919d0bed-05da-4c53-b021-920dc0b12c09"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/e82b2277-0dbb-4d8b-9e27-caa959797a3f"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-1"], "isController": false}, {"data": [0.9565217391304348, 500, 1500, "https://demoqa.com/books?book=9781449365035-2"], "isController": false}, {"data": [0.9565217391304348, 500, 1500, "https://demoqa.com/books?book=9781449365035-3"], "isController": false}]}, function(index, item){
        switch(index){
            case 0:
                item = item.toFixed(3);
                break;
            case 1:
            case 2:
                item = formatDuration(item);
                break;
        }
        return item;
    }, [[0, 0]], 3);

    // Create statistics table
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 1297, 26, 2.004626060138782, 346.62143407864266, 100, 1987, 117.0, 920.0, 1094.0, 1514.3399999999997, 5.019291571692279, 706.9707408643185, 3.6627168850593836], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["see books", 55, 0, 0.0, 1651.5636363636368, 1247, 2234, 1635.0, 1962.6, 2011.1999999999998, 2234.0, 0.2402050914744662, 289.0459048648628, 1.181086558177673], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=8a106492-d0af-4bfe-b944-d1bf29b922e7", 1, 0, 0.0, 458.0, 458, 458, 458.0, 458.0, 458.0, 458.0, 2.1834061135371177, 0.39446301855895194, 1.5053561681222707], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/0f168c88-f800-4e8f-a0d2-85ebce45cc32", 3, 0, 0.0, 744.6666666666667, 262, 1672, 300.0, 1672.0, 1672.0, 1672.0, 0.031963518970348506, 0.026646670599955253, 0.0204974389230425], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/937d5741-0ec0-4340-9955-8a287ecbe794", 3, 0, 0.0, 367.0, 288, 452, 361.0, 452.0, 452.0, 452.0, 0.0602796977977817, 0.03875403748392541, 0.03865592599662434], "isController": false}, {"data": ["deleteBook", 15, 2, 13.333333333333334, 653.3333333333334, 107, 1946, 577.0, 1344.2000000000003, 1946.0, 1946.0, 0.08767520428322599, 0.017175435526577274, 0.05903235434226061], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book", 15, 2, 13.333333333333334, 653.3333333333334, 107, 1946, 577.0, 1344.2000000000003, 1946.0, 1946.0, 0.08808710052499912, 0.017256125356752756, 0.059309687085256566], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-1", 19, 0, 0.0, 143.26315789473682, 102, 325, 110.0, 325.0, 325.0, 325.0, 0.11430359033593224, 0.03962085799884493, 0.06468351817427087], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-0", 19, 0, 0.0, 125.73684210526318, 102, 399, 112.0, 116.0, 399.0, 399.0, 0.11430909178418444, 0.08495040903101987, 0.0573778058369832], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-3", 19, 0, 0.0, 189.63157894736844, 100, 1009, 110.0, 333.0, 1009.0, 1009.0, 0.11430427798800408, 1.798095122967339, 0.06679303744066704], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-2", 19, 0, 0.0, 212.57894736842107, 101, 1010, 111.0, 330.0, 1010.0, 1010.0, 0.11430634099386355, 5.442505837519552, 0.06668261565996872], "isController": false}, {"data": ["goToProfile", 15, 2, 13.333333333333334, 235.93333333333334, 104, 361, 212.0, 326.8, 361.0, 361.0, 0.08864409984871408, 0.16460332134668115, 0.05729548328763237], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/59020809-6c78-4395-ba8e-ab9f82e7046e", 3, 0, 0.0, 373.6666666666667, 300, 505, 316.0, 505.0, 505.0, 505.0, 0.10867596449918493, 0.04811175511682666, 0.06969129233834451], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-0", 12, 0, 0.0, 131.0, 102, 314, 108.0, 270.20000000000016, 314.0, 314.0, 0.13926768409446993, 0.10349873788661289, 0.06990584924273197], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-1", 12, 0, 0.0, 123.16666666666666, 101, 312, 106.5, 252.60000000000022, 312.0, 312.0, 0.13926930040388097, 0.037265418272132214, 0.07942702288658836], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-3", 5, 0, 0.0, 834.0, 624, 940, 860.0, 940.0, 940.0, 940.0, 0.04622182779595836, 13.590752081137795, 0.026360886164882504], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-2", 5, 0, 0.0, 924.0, 738, 1094, 1021.0, 1094.0, 1094.0, 1094.0, 0.04630744438475929, 41.66751985721099, 0.026364492262026043], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-1", 5, 0, 0.0, 188.0, 102, 318, 109.0, 318.0, 318.0, 318.0, 0.046489140136864025, 0.08226398625781017, 0.025741545368751857], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-0", 11, 0, 0.0, 130.27272727272728, 105, 331, 112.0, 287.60000000000014, 331.0, 331.0, 0.05510607920246475, 0.040952857688550455, 0.027660668662174686], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-1", 11, 0, 0.0, 147.8181818181818, 101, 332, 111.0, 327.20000000000005, 332.0, 332.0, 0.05504375978903228, 0.014728506037299652, 0.03139214425468247], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-2", 11, 0, 0.0, 147.54545454545453, 104, 324, 111.0, 322.6, 324.0, 324.0, 0.055105527084366564, 0.014852661596958175, 0.032396022758582686], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-3", 11, 0, 0.0, 184.72727272727272, 101, 344, 110.0, 340.2, 344.0, 344.0, 0.055050646594867275, 0.01483786959002282, 0.03241751943037594], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-0", 5, 0, 0.0, 107.6, 104, 110, 107.0, 110.0, 110.0, 110.0, 0.046581825634910284, 0.03461793877750657, 0.026156786855540445], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-2", 15, 0, 0.0, 735.0666666666666, 104, 1296, 980.0, 1214.4, 1296.0, 1296.0, 0.07473431949419812, 44.837429111384026, 0.03965395207537205], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-2", 12, 0, 0.0, 144.66666666666666, 101, 341, 107.0, 338.90000000000003, 341.0, 341.0, 0.13926930040388097, 0.03753742862448354, 0.08187511605775033], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-3", 15, 0, 0.0, 676.3333333333334, 106, 1014, 811.0, 1003.8, 1014.0, 1014.0, 0.0746502635154302, 14.639810923324225, 0.03968225270856039], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-3", 12, 0, 0.0, 127.83333333333334, 102, 326, 111.0, 262.10000000000025, 326.0, 326.0, 0.13925960311013114, 0.03753481490077753, 0.08200541081582917], "isController": false}, {"data": ["deleteBooks", 14, 2, 14.285714285714286, 462.7857142857142, 109, 837, 455.0, 781.0, 837.0, 837.0, 0.09136174683659952, 0.0179970405319864, 0.06205919996476047], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/2db94762-7876-4515-bab5-e4db32eb2d6c", 3, 0, 0.0, 337.6666666666667, 203, 459, 351.0, 459.0, 459.0, 459.0, 0.026666666666666665, 0.026744791666666667, 0.017100694444444446], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296", 11, 0, 0.0, 322.1818181818182, 220, 657, 228.0, 615.6000000000001, 657.0, 657.0, 0.055014303718966935, 0.08526142578320363, 0.12372845846170004], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/22430119-970c-424f-9c06-30bf62b9143a", 3, 0, 0.0, 297.3333333333333, 211, 456, 225.0, 456.0, 456.0, 456.0, 0.025533218717551535, 0.02560802306926311, 0.01637384143020069], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=7273460a-2fc7-4a49-893d-a5548f59996d", 1, 0, 0.0, 436.0, 436, 436, 436.0, 436.0, 436.0, 436.0, 2.293577981651376, 0.4143671158256881, 1.581314506880734], "isController": false}, {"data": ["https://demoqa.com/Account/v1/Login", 21, 0, 0.0, 441.09523809523813, 120, 933, 466.0, 800.4000000000001, 923.4999999999999, 933.0, 0.0905957316468147, 0.055649135943209416, 0.04096271850827657], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-0", 15, 0, 0.0, 110.53333333333332, 107, 115, 109.0, 115.0, 115.0, 115.0, 0.07473134082971716, 0.05553764684708473, 0.037511630064916625], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-1", 15, 0, 0.0, 169.60000000000002, 107, 344, 113.0, 338.6, 344.0, 344.0, 0.07465472191116088, 0.09472789909170087, 0.03839663431628717], "isController": false}, {"data": ["login", 21, 0, 0.0, 2134.0476190476193, 1285, 3347, 2125.0, 3226.6, 3335.5, 3347.0, 0.08992882775631858, 25.739412854415935, 0.17118845629673088], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/e12727ef-0eab-4325-894b-4940a9ae4d07", 3, 0, 0.0, 292.3333333333333, 207, 437, 233.0, 437.0, 437.0, 437.0, 0.03032508491023775, 0.024649002936479057, 0.019446750414442826], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=04b2d449-ef93-4d79-aab0-5d869db13b37", 1, 0, 0.0, 601.0, 601, 601, 601.0, 601.0, 601.0, 601.0, 1.663893510815308, 0.3006057612312812, 1.1471765806988352], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818", 12, 0, 0.0, 112.83333333333334, 108, 116, 114.0, 116.0, 116.0, 116.0, 0.13206841143712444, 0.1069186651185314, 0.046946193128040326], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/919d0bed-05da-4c53-b021-920dc0b12c09", 3, 0, 0.0, 834.0, 304, 1114, 1084.0, 1114.0, 1114.0, 1114.0, 0.0288711384852276, 0.028955721898758544, 0.01851436940621692], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862", 15, 0, 0.0, 883.7333333333332, 221, 1405, 1111.0, 1323.4, 1405.0, 1405.0, 0.07460719312818012, 59.54263595140336, 0.15506735941517907], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/a07984c5-3e32-456d-a8c1-1c9318f3402a", 3, 0, 0.0, 803.3333333333334, 209, 1973, 228.0, 1973.0, 1973.0, 1973.0, 0.024478805434294804, 0.024550520684590592, 0.01569767145363306], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711", 19, 0, 0.0, 387.1578947368421, 214, 1126, 422.0, 725.0, 1126.0, 1126.0, 0.11423211966716366, 7.360421219668366, 0.25537243240765234], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 9, 4, 44.44444444444444, 653.2222222222222, 104, 1205, 935.0, 1205.0, 1205.0, 1205.0, 0.0831186102568365, 55.2536373050176, 0.1286011570803203], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/6c31c1ce-83b9-49f0-a07a-f9a96fc5c031", 2, 0, 0.0, 221.0, 204, 238, 221.0, 238.0, 238.0, 238.0, 0.033211557622052475, 0.029352011374958485, 0.020643707447691798], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=e82b2277-0dbb-4d8b-9e27-caa959797a3f", 1, 0, 0.0, 438.0, 438, 438, 438.0, 438.0, 438.0, 438.0, 2.28310502283105, 0.4124750285388128, 1.574093892694064], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/fcdfcdf9-6ddb-4272-89d9-23312272a062", 1, 0, 0.0, 427.0, 427, 427, 427.0, 427.0, 427.0, 427.0, 2.34192037470726, 0.7478593384074942, 1.3973763173302107], "isController": false}, {"data": ["register", 24, 8, 33.333333333333336, 718.0833333333335, 136, 1360, 823.5, 1120.5, 1306.75, 1360.0, 0.09635110342086564, 0.03010971981902051, 0.04347090798871086], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244", 17, 0, 0.0, 143.11764705882356, 106, 411, 114.0, 337.3999999999999, 411.0, 411.0, 0.07638801516976114, 0.05930514849605478, 0.027153552267376025], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818", 12, 0, 0.0, 299.0833333333333, 212, 641, 226.0, 582.2000000000003, 641.0, 641.0, 0.13908367041806236, 0.2155525243686181, 0.3128024345437476], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035", 23, 0, 0.0, 367.4347826086956, 208, 1278, 227.0, 770.2000000000007, 1219.3999999999992, 1278.0, 0.12502174291181076, 13.182951442302466, 0.2783952660924726], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-0", 8, 0, 0.0, 111.625, 108, 115, 111.5, 115.0, 115.0, 115.0, 0.04072179379501667, 0.030262973708991878, 0.020440431651014227], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-1", 8, 0, 0.0, 135.875, 101, 331, 108.5, 331.0, 331.0, 331.0, 0.04072179379501667, 0.010896261230307194, 0.023224148023720442], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=937d5741-0ec0-4340-9955-8a287ecbe794", 1, 0, 0.0, 725.0, 725, 725, 725.0, 725.0, 725.0, 725.0, 1.379310344827586, 0.2491918103448276, 0.950969827586207], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=0f168c88-f800-4e8f-a0d2-85ebce45cc32", 1, 0, 0.0, 452.0, 452, 452, 452.0, 452.0, 452.0, 452.0, 2.2123893805309733, 0.3996992533185841, 1.5253387721238938], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-2", 8, 0, 0.0, 109.75, 107, 114, 109.5, 114.0, 114.0, 114.0, 0.040722208365359655, 0.010975907723475843, 0.023940204527291516], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-3", 8, 0, 0.0, 137.0, 104, 336, 111.0, 336.0, 336.0, 336.0, 0.04072179379501667, 0.010975795983813087, 0.023979728182026417], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 2, 2, 100.0, 111.0, 109, 113, 111.0, 113.0, 113.0, 113.0, 0.5412719891745602, 0.159632949932341, 0.3345948917456022], "isController": false}, {"data": ["https://demoqa.com/books", 55, 0, 0.0, 1101.618181818182, 807, 1799, 971.0, 1520.8, 1560.6, 1799.0, 0.24252151827289403, 290.14004997596834, 0.4788852636208904], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 24, 8, 33.333333333333336, 718.0833333333335, 136, 1360, 823.5, 1120.5, 1306.75, 1360.0, 0.09512258923687904, 0.029725809136524693, 0.042916636940857525], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-3", 9, 0, 0.0, 178.55555555555554, 104, 426, 109.0, 426.0, 426.0, 426.0, 0.066773999688388, 0.01799767960351083, 0.03932101739462692], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-2", 9, 0, 0.0, 193.11111111111111, 106, 420, 114.0, 420.0, 420.0, 420.0, 0.06677697233207446, 0.017998480823879448, 0.039257555999910966], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-2", 17, 0, 0.0, 247.52941176470583, 101, 980, 111.0, 895.9999999999999, 980.0, 980.0, 0.07703741299303944, 12.249758514616717, 0.044121266517727666], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-3", 17, 0, 0.0, 270.4117647058824, 103, 944, 111.0, 920.8, 944.0, 944.0, 0.07703462026463657, 4.014287868746601, 0.04419489617319195], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-0", 17, 0, 0.0, 122.94117647058823, 102, 347, 111.0, 161.39999999999984, 347.0, 347.0, 0.07703392211417334, 0.05724884250867765, 0.03866741793621591], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-1", 9, 0, 0.0, 108.0, 100, 111, 109.0, 111.0, 111.0, 111.0, 0.06677647687308018, 0.017867924475804656, 0.03808345946667854], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-1", 17, 0, 0.0, 120.29411764705884, 100, 319, 109.0, 154.99999999999986, 319.0, 319.0, 0.07703811120677936, 0.04103270720986088, 0.04279403351157838], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-0", 9, 0, 0.0, 157.88888888888886, 108, 332, 110.0, 332.0, 332.0, 332.0, 0.06677598142143805, 0.04962550963058043, 0.033518412549432774], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574", 9, 0, 0.0, 160.55555555555557, 109, 333, 113.0, 333.0, 333.0, 333.0, 0.0611795415613019, 0.04815499072110286, 0.021747415164369035], "isController": false}, {"data": ["deleteAccount", 14, 2, 14.285714285714286, 657.2857142857143, 104, 1973, 454.0, 1822.5, 1973.0, 1973.0, 0.08864743017431884, 0.017116077477853972, 0.060326752844632715], "isController": true}, {"data": ["https://demoqa.com/Account/v1/GenerateToken", 21, 0, 0.0, 1078.5714285714284, 757, 1987, 974.0, 1565.0, 1948.0999999999995, 1987.0, 0.08821046176076482, 0.045655805403520856, 0.04057336668878929], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574", 9, 0, 0.0, 362.8888888888889, 217, 759, 224.0, 759.0, 759.0, 759.0, 0.06671954808626096, 0.10340226837196889, 0.15005382738540918], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/435f5c8c-9e96-41a9-8b36-198f2acb0b74", 1, 0, 0.0, 1334.0, 1334, 1334, 1334.0, 1334.0, 1334.0, 1334.0, 0.7496251874062968, 0.23938226199400298, 0.44728612256371814], "isController": false}, {"data": ["addBook", 59, 10, 16.949152542372882, 1008.0847457627123, 529, 2010, 874.0, 1724.0, 1780.0, 2010.0, 0.28089085247993295, 92.22531537734592, 1.0198426401240681], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/8a106492-d0af-4bfe-b944-d1bf29b922e7", 3, 0, 0.0, 354.66666666666663, 202, 652, 210.0, 652.0, 652.0, 652.0, 0.016154914863598668, 0.022270854312285274, 0.010359759857190553], "isController": false}, {"data": ["https://demoqa.com/books-0", 55, 0, 0.0, 193.0181818181818, 103, 448, 114.0, 427.0, 442.2, 448.0, 0.24326810799334772, 0.18078811541302503, 0.11759542329756555], "isController": false}, {"data": ["https://demoqa.com/books-3", 55, 0, 0.0, 695.2727272727273, 509, 1102, 641.0, 927.3999999999999, 1050.1999999999998, 1102.0, 0.24305632277879666, 71.46662912643347, 0.12224024046003933], "isController": false}, {"data": ["https://demoqa.com/books-1", 55, 0, 0.0, 180.00000000000003, 100, 445, 112.0, 337.4, 341.79999999999995, 445.0, 0.24364852592641814, 0.4311436806432321, 0.11849313077280882], "isController": false}, {"data": ["https://demoqa.com/books-2", 55, 0, 0.0, 893.2727272727276, 695, 1690, 833.0, 1097.8, 1141.0, 1690.0, 0.24301229200357008, 218.6628875148569, 0.12198077938460451], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035", 23, 0, 0.0, 142.56521739130437, 106, 350, 114.0, 321.40000000000003, 346.59999999999997, 350.0, 0.12751071367192046, 0.09525946870997964, 0.04532607400056548], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=2db94762-7876-4515-bab5-e4db32eb2d6c", 1, 0, 0.0, 625.0, 625, 625, 625.0, 625.0, 625.0, 625.0, 1.6, 0.2890625, 1.103125], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 173, 10, 5.780346820809249, 155.0173410404625, 102, 618, 114.0, 250.0, 321.29999999999995, 473.6999999999982, 0.7356349209723988, 1.5842278730158055, 0.3538980677889706], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846", 8, 0, 0.0, 116.25000000000001, 111, 136, 114.5, 136.0, 136.0, 136.0, 0.04051945947041066, 0.03137883921878482, 0.014403401608622541], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=59020809-6c78-4395-ba8e-ab9f82e7046e", 1, 0, 0.0, 295.0, 295, 295, 295.0, 295.0, 295.0, 295.0, 3.389830508474576, 0.6124205508474576, 2.337129237288136], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=a07984c5-3e32-456d-a8c1-1c9318f3402a", 1, 0, 0.0, 837.0, 837, 837, 837.0, 837.0, 837.0, 837.0, 1.194743130227001, 0.21584714755077658, 0.823719384707288], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711", 19, 0, 0.0, 116.05263157894736, 108, 139, 114.0, 125.0, 139.0, 139.0, 0.11277102140868812, 0.09151632694396467, 0.0400865740163696], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=22430119-970c-424f-9c06-30bf62b9143a", 1, 0, 0.0, 464.0, 464, 464, 464.0, 464.0, 464.0, 464.0, 2.155172413793103, 0.3893622036637931, 1.4858903556034482], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/04b2d449-ef93-4d79-aab0-5d869db13b37", 3, 0, 0.0, 309.6666666666667, 216, 424, 289.0, 424.0, 424.0, 424.0, 0.03412386964681795, 0.028447666069498945, 0.021882820053460726], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846", 8, 0, 0.0, 252.375, 222, 446, 225.0, 446.0, 446.0, 446.0, 0.040698384274144316, 0.06307454672174514, 0.09153162010093199], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244", 17, 0, 0.0, 404.41176470588243, 209, 1328, 223.0, 1087.1999999999998, 1328.0, 1328.0, 0.07699519459403151, 16.3535086455413, 0.1696875367991739], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=e12727ef-0eab-4325-894b-4940a9ae4d07", 1, 0, 0.0, 437.0, 437, 437, 437.0, 437.0, 437.0, 437.0, 2.288329519450801, 0.41341890732265446, 1.577695938215103], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296", 11, 0, 0.0, 113.63636363636364, 105, 117, 115.0, 117.0, 117.0, 117.0, 0.05364990025995815, 0.044481216133500465, 0.019070862983032], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/eb3ab905-bcb3-45f6-bbca-5445a6ff7624", 1, 0, 0.0, 237.0, 237, 237, 237.0, 237.0, 237.0, 237.0, 4.219409282700422, 1.3474090189873418, 2.517635812236287], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/7273460a-2fc7-4a49-893d-a5548f59996d", 3, 0, 0.0, 277.0, 197, 422, 212.0, 422.0, 422.0, 422.0, 0.03998080921157844, 0.0333303555959806, 0.02563873507383123], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=919d0bed-05da-4c53-b021-920dc0b12c09", 1, 0, 0.0, 489.0, 489, 489, 489.0, 489.0, 489.0, 489.0, 2.044989775051125, 0.36945616053169733, 1.409924591002045], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862", 15, 0, 0.0, 110.26666666666667, 103, 120, 110.0, 119.4, 120.0, 120.0, 0.07568380316156474, 0.05875842139984762, 0.026903226905087462], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/e82b2277-0dbb-4d8b-9e27-caa959797a3f", 3, 0, 0.0, 783.3333333333334, 302, 1626, 422.0, 1626.0, 1626.0, 1626.0, 0.029246037161964552, 0.02438121782935912, 0.018754782945660863], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-0", 23, 0, 0.0, 110.69565217391303, 104, 134, 110.0, 114.6, 130.19999999999993, 134.0, 0.12524913687007852, 0.0930806573809861, 0.06286919565548864], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-1", 23, 0, 0.0, 146.30434782608694, 102, 336, 110.0, 326.0, 334.79999999999995, 336.0, 0.12524913687007852, 0.04987204507335243, 0.07051645528605814], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-2", 23, 0, 0.0, 229.34782608695656, 103, 1166, 110.0, 592.2000000000006, 1085.7999999999988, 1166.0, 0.1250945007369698, 9.81863294486052, 0.0726070747738781], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-3", 23, 0, 0.0, 219.7391304347826, 103, 872, 109.0, 525.8000000000004, 828.1999999999994, 872.0, 0.12509790270646592, 3.229302076081281, 0.0727312152581368], "isController": false}]}, function(index, item){
        switch(index){
            // Errors pct
            case 3:
                item = item.toFixed(2) + '%';
                break;
            // Mean
            case 4:
            // Mean
            case 7:
            // Median
            case 8:
            // Percentile 1
            case 9:
            // Percentile 2
            case 10:
            // Percentile 3
            case 11:
            // Throughput
            case 12:
            // Kbytes/s
            case 13:
            // Sent Kbytes/s
                item = item.toFixed(2);
                break;
        }
        return item;
    }, [[0, 0]], 0, summaryTableHeader);

    // Create error table
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["406/Not Acceptable", 8, 30.76923076923077, 0.6168080185042406], "isController": false}, {"data": ["Test failed: code expected to contain /200/", 2, 7.6923076923076925, 0.15420200462606015], "isController": false}, {"data": ["Test failed: code expected to contain /204/", 2, 7.6923076923076925, 0.15420200462606015], "isController": false}, {"data": ["401/Unauthorized", 14, 53.84615384615385, 1.079414032382421], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 1297, 26, "401/Unauthorized", 14, "406/Not Acceptable", 8, "Test failed: code expected to contain /200/", 2, "Test failed: code expected to contain /204/", 2, "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book", 15, 2, "401/Unauthorized", 2, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 9, 4, "Test failed: code expected to contain /200/", 2, "Test failed: code expected to contain /204/", 2, "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 2, 2, "401/Unauthorized", 2, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 24, 8, "406/Not Acceptable", 8, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 173, 10, "401/Unauthorized", 10, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
